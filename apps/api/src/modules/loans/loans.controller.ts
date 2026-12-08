import { Body, Controller, Delete, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { CurrentWorkspace } from "@/common/decorators/current-workspace.decorator";
import { JwtAuthGuard } from "@/common/guards/jwt-auth.guard";
import { WorkspaceGuard } from "@/common/guards/workspace.guard";
import { ZodValidationPipe } from "@/common/pipes/zod-validation.pipe";
import {
  createLoanSchema,
  recordLoanPaymentSchema,
  simulatePrepaymentSchema,
  type CreateLoanInput,
  type RecordLoanPaymentInput,
  type SimulatePrepaymentInput,
} from "./loans.schema";
import { LoansService } from "./loans.service";

@ApiTags("Loans")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard)
@Controller("loans")
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  @Get()
  @ApiOperation({ summary: "List all loans and debt summary for current workspace" })
  findAll(
    @CurrentUser("id") userId: string,
    @CurrentWorkspace("id") workspaceId: string,
    @CurrentWorkspace("memberUserIds") memberUserIds: string[] | undefined,
  ) {
    return this.loansService.findAll(userId, workspaceId, memberUserIds);
  }

  @Post()
  @ApiOperation({ summary: "Create a loan or credit card EMI" })
  create(
    @CurrentUser("id") userId: string,
    @CurrentWorkspace("id") workspaceId: string,
    @Body(new ZodValidationPipe(createLoanSchema)) body: CreateLoanInput,
  ) {
    return this.loansService.create(userId, body, workspaceId);
  }

  @Get(":id/amortization")
  @ApiOperation({ summary: "Compute remaining amortization schedule for a loan" })
  amortization(
    @CurrentUser("id") userId: string,
    @CurrentWorkspace("id") workspaceId: string,
    @CurrentWorkspace("memberUserIds") memberUserIds: string[] | undefined,
    @Param("id") id: string,
  ) {
    return this.loansService.getAmortization(id, userId, workspaceId, memberUserIds);
  }

  @Post(":id/payments")
  @ApiOperation({ summary: "Record a loan payment with principal/interest split" })
  recordPayment(
    @CurrentUser("id") userId: string,
    @CurrentWorkspace("id") workspaceId: string,
    @Param("id") id: string,
    @Body(new ZodValidationPipe(recordLoanPaymentSchema)) body: RecordLoanPaymentInput,
  ) {
    return this.loansService.recordPayment(id, userId, body, workspaceId);
  }

  @Post(":id/simulate-prepayment")
  @ApiOperation({ summary: "Simulate lump-sum or extra monthly prepayment savings" })
  simulatePrepayment(
    @CurrentUser("id") userId: string,
    @CurrentWorkspace("id") workspaceId: string,
    @CurrentWorkspace("memberUserIds") memberUserIds: string[] | undefined,
    @Param("id") id: string,
    @Body(new ZodValidationPipe(simulatePrepaymentSchema)) body: SimulatePrepaymentInput,
  ) {
    return this.loansService.simulatePrepayment(id, userId, body, workspaceId, memberUserIds);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete a loan" })
  remove(
    @CurrentUser("id") userId: string,
    @CurrentWorkspace("id") workspaceId: string,
    @Param("id") id: string,
  ) {
    return this.loansService.remove(id, userId, workspaceId);
  }
}
