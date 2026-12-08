import { Injectable } from "@nestjs/common";
import { DEFAULT_HEALTH_CONFIG, type HealthConfig } from "@fin-ai/shared-types";
import { mergeHealthConfig } from "@fin-ai/finance-engine";
import { PrismaService } from "@/modules/prisma/prisma.service";
import { z } from "zod";

const HEALTH_CONFIG_KEY = "health_config";

export const updateHealthConfigSchema = z.object({
  weights: z.record(z.string(), z.number().min(0).max(1)).optional(),
  targets: z
    .object({
      freeCashRate: z.number().min(0).max(1).optional(),
      savingsRate: z.number().min(0).max(100).optional(),
      emergencyRunwayMonths: z.number().min(1).max(24).optional(),
      debtPressureRate: z.number().min(0).max(100).optional(),
      budgetControlRate: z.number().min(0).max(100).optional(),
      goalProgressRate: z.number().min(0).max(100).optional(),
      investmentDiversificationScore: z.number().min(0).max(100).optional(),
    })
    .optional(),
  riskCaps: z
    .object({
      minEmergencyMonths: z.number().min(0).max(12).optional(),
      emergencyCapScore: z.number().min(0).max(100).optional(),
      maxDebtPressureRate: z.number().min(0).max(100).optional(),
      debtCapScore: z.number().min(0).max(100).optional(),
      negativeFreeCashCapScore: z.number().min(0).max(100).optional(),
    })
    .optional(),
});

export type UpdateHealthConfigInput = z.infer<typeof updateHealthConfigSchema>;

/** Manages live-configurable Financial Health scoring weights, targets, and risk caps. */
@Injectable()
export class HealthConfigService {
  private cached: HealthConfig | null = null;

  constructor(private readonly prisma: PrismaService) {}

  async getConfig(): Promise<HealthConfig> {
    if (this.cached) return this.cached;
    const row = await this.prisma.client.systemConfig.findUnique({
      where: { key: HEALTH_CONFIG_KEY },
    });
    const parsed = row?.value
      ? mergeHealthConfig(row.value as unknown as Partial<HealthConfig>)
      : DEFAULT_HEALTH_CONFIG;
    this.cached = parsed;
    return parsed;
  }

  async updateConfig(input: UpdateHealthConfigInput): Promise<HealthConfig> {
    const current = await this.getConfig();
    const merged = mergeHealthConfig({
      weights: { ...current.weights, ...(input.weights ?? {}) } as HealthConfig["weights"],
      targets: { ...current.targets, ...(input.targets ?? {}) },
      riskCaps: { ...current.riskCaps, ...(input.riskCaps ?? {}) },
    });
    await this.prisma.client.systemConfig.upsert({
      where: { key: HEALTH_CONFIG_KEY },
      create: { key: HEALTH_CONFIG_KEY, value: merged as unknown as object },
      update: { value: merged as unknown as object },
    });
    this.cached = merged;
    return merged;
  }
}
