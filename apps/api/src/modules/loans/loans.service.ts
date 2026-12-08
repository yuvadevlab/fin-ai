import { Injectable, NotFoundException } from "@nestjs/common";
import { LoanType } from "@fin-ai/database";
import {
  calculateLoanAmortization,
  calculateLoanEmi,
  simulateLoanPrepayment,
} from "@fin-ai/finance-engine";
import { buildWorkspaceScope, resolveWorkspaceMemberIds } from "@/common/utils/workspace.util";
import { PrismaService } from "@/modules/prisma/prisma.service";
import type {
  CreateLoanInput,
  RecordLoanPaymentInput,
  SimulatePrepaymentInput,
} from "./loans.schema";

@Injectable()
export class LoansService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string, workspaceId?: string, memberUserIds?: string[]) {
    const resolvedMemberIds =
      memberUserIds ?? (await resolveWorkspaceMemberIds(this.prisma.client, workspaceId, userId));
    const loans = await this.prisma.client.loan.findMany({
      where: buildWorkspaceScope(userId, workspaceId, resolvedMemberIds),
      include: { payments: { orderBy: { paymentDate: "desc" }, take: 5 } },
      orderBy: [{ isActive: "desc" }, { outstandingBalance: "desc" }],
    });

    const totalOutstandingDebt = loans
      .filter((l) => l.isActive && l.type !== LoanType.LENT_RECEIVABLE)
      .reduce((s, l) => s + l.outstandingBalance, 0);
    const totalReceivables = loans
      .filter((l) => l.isActive && l.type === LoanType.LENT_RECEIVABLE)
      .reduce((s, l) => s + l.outstandingBalance, 0);
    const monthlyEmiCommitment = loans
      .filter((l) => l.isActive && l.type !== LoanType.LENT_RECEIVABLE)
      .reduce((s, l) => s + l.emiAmount, 0);

    return { loans, totalOutstandingDebt, totalReceivables, monthlyEmiCommitment };
  }

  async findOne(id: string, userId: string, workspaceId?: string, memberUserIds?: string[]) {
    const resolvedMemberIds =
      memberUserIds ?? (await resolveWorkspaceMemberIds(this.prisma.client, workspaceId, userId));
    const loan = await this.prisma.client.loan.findFirst({
      where: { id, ...buildWorkspaceScope(userId, workspaceId, resolvedMemberIds) },
      include: { payments: { orderBy: { paymentDate: "desc" } } },
    });
    if (!loan) throw new NotFoundException("Loan not found");
    return loan;
  }

  async create(userId: string, input: CreateLoanInput, workspaceId?: string) {
    const emiAmount =
      input.emiAmount && input.emiAmount > 0
        ? input.emiAmount
        : calculateLoanEmi(input.principalAmount, input.interestRateAnnual, input.tenureMonths);
    return this.prisma.client.loan.create({
      data: {
        userId,
        workspaceId: workspaceId ?? null,
        name: input.name,
        lender: input.lender ?? null,
        type: input.type as LoanType,
        principalAmount: input.principalAmount,
        outstandingBalance: input.outstandingBalance ?? input.principalAmount,
        interestRateAnnual: input.interestRateAnnual,
        tenureMonths: input.tenureMonths,
        emiAmount,
        startDate: input.startDate ? new Date(input.startDate) : new Date(),
        dueDayOfMonth: input.dueDayOfMonth ?? null,
        linkedPaymentAccountId: input.linkedPaymentAccountId ?? null,
        linkedCardAccountId: input.linkedCardAccountId ?? null,
      },
    });
  }

  async recordPayment(
    id: string,
    userId: string,
    input: RecordLoanPaymentInput,
    workspaceId?: string,
  ) {
    const loan = await this.findOne(id, userId, workspaceId);
    const monthlyRate = Math.max(0, loan.interestRateAnnual) / 12 / 100;
    const interestComponent = Math.min(
      input.amount,
      Math.round(loan.outstandingBalance * monthlyRate * 100) / 100,
    );
    const principalComponent = Math.max(
      0,
      Math.round((input.amount - interestComponent) * 100) / 100,
    );
    const nextBalance = Math.max(
      0,
      Math.round((loan.outstandingBalance - principalComponent) * 100) / 100,
    );

    return this.prisma.client.$transaction(async (tx) => {
      const payment = await tx.loanPayment.create({
        data: {
          loanId: loan.id,
          userId,
          workspaceId: workspaceId ?? loan.workspaceId ?? null,
          amount: input.amount,
          principalComponent,
          interestComponent,
          paymentDate: input.paymentDate ? new Date(input.paymentDate) : new Date(),
          notes: input.notes ?? null,
        },
      });
      const updatedLoan = await tx.loan.update({
        where: { id: loan.id },
        data: {
          outstandingBalance: nextBalance,
          isActive: nextBalance > 0.01,
        },
      });
      return { payment, loan: updatedLoan };
    });
  }

  async getAmortization(
    id: string,
    userId: string,
    workspaceId?: string,
    memberUserIds?: string[],
  ) {
    const loan = await this.findOne(id, userId, workspaceId, memberUserIds);
    return {
      loanId: loan.id,
      schedule: calculateLoanAmortization(
        loan.outstandingBalance,
        loan.interestRateAnnual,
        loan.emiAmount,
      ),
    };
  }

  async simulatePrepayment(
    id: string,
    userId: string,
    input: SimulatePrepaymentInput,
    workspaceId?: string,
    memberUserIds?: string[],
  ) {
    const loan = await this.findOne(id, userId, workspaceId, memberUserIds);
    return simulateLoanPrepayment({
      outstandingBalance: loan.outstandingBalance,
      annualInterestRate: loan.interestRateAnnual,
      emiAmount: loan.emiAmount,
      lumpSumPrepayment: input.lumpSumPrepayment,
      extraMonthlyPayment: input.extraMonthlyPayment,
    });
  }

  async remove(id: string, userId: string, workspaceId?: string) {
    const loan = await this.findOne(id, userId, workspaceId);
    return this.prisma.client.loan.delete({ where: { id: loan.id } });
  }
}
