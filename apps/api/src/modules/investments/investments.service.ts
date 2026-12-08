import { Injectable, NotFoundException } from "@nestjs/common";
import { Logger } from "@yuva-devlab/logger";
import { PrismaService } from "@/modules/prisma/prisma.service";
import { CreateInvestmentInput } from "@fin-ai/validation";
import { calculateAssetAllocation, calculatePortfolioValue } from "@fin-ai/finance-engine";
import { AssetClass, Prisma } from "@fin-ai/database";
import { resolveWorkspaceMemberIds } from "@/common/utils/workspace.util";

/**
 * Investment portfolio service.
 *
 * Investments are holdings (stocks, mutual funds, crypto, etc.) tracked by
 * current market value. The service computes the total portfolio value and
 * asset allocation breakdown using pure helpers from finance-engine.
 */
@Injectable()
export class InvestmentsService {
  private readonly logger = new Logger(InvestmentsService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Lists all investments for a user with their asset allocation percentages.
   * The allocation is computed across all investments by asset class, so the
   * user can see how their portfolio is distributed.
   */
  async findAll(userId: string, workspaceId?: string, memberUserIds?: string[]) {
    this.logger.info(`[findAll] Listing investments for user ${userId.slice(0, 8)}`);
    const resolvedMemberIds =
      memberUserIds ?? (await resolveWorkspaceMemberIds(this.prisma.client, workspaceId, userId));
    const where: Prisma.InvestmentWhereInput = workspaceId
      ? {
          OR: [{ workspaceId }, { userId: { in: resolvedMemberIds } }],
        }
      : { userId };

    const investments = await this.prisma.client.investment.findMany({
      where,
      orderBy: { currentValue: "desc" },
    });

    const totalValue = calculatePortfolioValue(investments);
    const allocated = calculateAssetAllocation(investments);

    this.logger.info(
      `[findAll] Found ${investments.length} investment(s), total value: ${totalValue} (user: ${userId.slice(0, 8)})`,
    );
    return { investments: allocated, totalValue };
  }

  /** Finds a single investment by ID, scoped to the user or workspace. Throws if not found. */
  async findOne(id: string, userId: string, workspaceId?: string, memberUserIds?: string[]) {
    this.logger.info(
      `[findOne] Looking up investment ${id.slice(0, 8)} for user ${userId.slice(0, 8)}`,
    );
    const resolvedMemberIds =
      memberUserIds ?? (await resolveWorkspaceMemberIds(this.prisma.client, workspaceId, userId));
    const where: Prisma.InvestmentWhereInput = {
      id,
      ...(workspaceId
        ? {
            OR: [{ workspaceId }, { userId: { in: resolvedMemberIds } }],
          }
        : { userId }),
    };

    const investment = await this.prisma.client.investment.findFirst({ where });
    if (!investment) {
      this.logger.warn(
        `[findOne] Investment ${id.slice(0, 8)} not found for user ${userId.slice(0, 8)}`,
      );
      throw new NotFoundException(`Investment ${id} not found`);
    }
    return investment;
  }

  /** Creates a new investment holding for the user. */
  async create(userId: string, input: CreateInvestmentInput, workspaceId?: string) {
    this.logger.info(
      `[create] Adding investment "${input.name}" [${input.assetClass}] value: ${input.currentValue} (user: ${userId.slice(0, 8)})`,
    );
    const inv = await this.prisma.client.investment.create({
      data: {
        userId,
        ...(workspaceId && { workspaceId }),
        name: input.name,
        assetClass: input.assetClass as AssetClass,
        currentValue: input.currentValue,
        investedAmount: input.investedAmount,
      },
    });
    this.logger.info(
      `Created investment "${inv.name}" [${inv.assetClass}] value: ${inv.currentValue} for user ${userId.slice(0, 8)}`,
    );
    return inv;
  }

  /** Updates an investment holding: name, assetClass, currentValue, or investedAmount. */
  async update(
    id: string,
    userId: string,
    input: Partial<CreateInvestmentInput>,
    workspaceId?: string,
  ) {
    this.logger.info(
      `[update] Updating investment ${id.slice(0, 8)} for user ${userId.slice(0, 8)}`,
    );
    await this.findOne(id, userId, workspaceId);
    const updated = await this.prisma.client.investment.update({
      where: { id },
      data: {
        ...(input.name !== undefined && { name: input.name }),
        ...(input.assetClass !== undefined && { assetClass: input.assetClass as AssetClass }),
        ...(input.currentValue !== undefined && { currentValue: input.currentValue }),
        ...(input.investedAmount !== undefined && { investedAmount: input.investedAmount }),
      },
    });
    this.logger.info(`Updated investment ${id.slice(0, 8)} for user ${userId.slice(0, 8)}`);
    return updated;
  }

  /** Updates the current market value of an investment. */
  async updateValue(id: string, userId: string, currentValue: number, workspaceId?: string) {
    this.logger.info(
      `[updateValue] Updating investment ${id.slice(0, 8)} to value: ${currentValue} (user: ${userId.slice(0, 8)})`,
    );
    await this.findOne(id, userId, workspaceId);
    const updated = await this.prisma.client.investment.update({
      where: { id },
      data: { currentValue },
    });
    this.logger.info(
      `Updated investment ${id.slice(0, 8)} currentValue: ${currentValue} (user: ${userId.slice(0, 8)})`,
    );
    return updated;
  }

  /** Syncs mutual fund NAV from AMFI MFAPI (`api.mfapi.in`) when `schemeCode` and `units` are set. */
  async syncNav(id: string, userId: string, workspaceId?: string) {
    const investment = await this.findOne(id, userId, workspaceId);
    if (!investment.schemeCode) {
      return { synced: false, reason: "Missing AMFI schemeCode on investment", investment };
    }
    const res = await fetch(
      `https://api.mfapi.in/mf/${encodeURIComponent(investment.schemeCode)}`,
      {
        signal: AbortSignal.timeout(5_000),
      },
    );
    if (!res.ok) {
      throw new Error(`MFAPI lookup failed with HTTP ${res.status}`);
    }
    const payload = (await res.json()) as { data?: Array<{ nav?: string }> };
    const latestNav = parseFloat(payload.data?.[0]?.nav ?? "");
    if (!Number.isFinite(latestNav) || latestNav <= 0) {
      return { synced: false, reason: "Invalid NAV returned by MFAPI", investment };
    }
    const nextValue =
      investment.units && investment.units > 0
        ? Math.round(investment.units * latestNav * 100) / 100
        : investment.currentValue;
    const updated = await this.prisma.client.investment.update({
      where: { id: investment.id },
      data: { currentValue: nextValue, lastSyncedAt: new Date() },
    });
    return { synced: true, latestNav, investment: updated };
  }

  /** Deletes an investment. The investment must belong to the user (enforced by findOne). */
  async remove(id: string, userId: string, workspaceId?: string) {
    this.logger.info(
      `[remove] Deleting investment ${id.slice(0, 8)} for user ${userId.slice(0, 8)}`,
    );
    await this.findOne(id, userId, workspaceId);
    await this.prisma.client.investment.delete({ where: { id } });
    this.logger.info(`Deleted investment ${id.slice(0, 8)} for user ${userId.slice(0, 8)}`);
    return { deleted: true };
  }
}
