/**
 * @file apps/api/src/config/api-config.schema.ts
 * @description Zod validation schema for FinAI API environment configuration.
 * @module @fin-ai/api/config
 */

import { z } from "zod";
import { DEVLAB_CONFIG } from "@fin-ai/shared-types";

/**
 * Zod schema validating backend runtime configuration.
 * Consolidates all environment variables into a strongly-typed schema.
 */
export const ApiConfigSchema = z
  .object({
    /** HTTP server port */
    port: z.coerce.number().int().positive().default(DEVLAB_CONFIG.DEFAULT_API_PORT),

    /**
     * Single canonical web URL for frontend access and CORS origins.
     * Can be a single origin or comma-separated origins.
     */
    webUrl: z.string().default(DEVLAB_CONFIG.DEFAULT_WEB_URL),

    /**
     * DevLab Portal API base URL for OIDC discovery and JWKS public key verification.
     */
    portalApiUrl: z.string().default(DEVLAB_CONFIG.DEFAULT_PORTAL_API_URL),

    /**
     * @deprecated Use portalApiUrl instead.
     */
    gatewayUrl: z.string().default(DEVLAB_CONFIG.DEFAULT_PORTAL_API_URL),

    /** Node execution environment mode */
    nodeEnv: z.enum(["development", "test", "production"]).default("development"),

    /** PostgreSQL database connection string */
    databaseUrl: z.string().optional(),

    /** JWT secret key used for signing and verifying tokens */
    jwtSecret: z.string().default("SuperSecretProductionJwtKey2026FinAi!"),

    /** JWT expiration duration string (e.g., '7d', '24h') */
    jwtExpiry: z.string().default("7d"),

    /** DevLab AI Studio Gateway base URL for centralized LLM execution */
    studioGatewayUrl: z.string().default("http://localhost:8002"),

    /** Master switch for application logging */
    logEnabled: z.boolean().default(true),

    /** Minimum log level threshold */
    logLevel: z.enum(["debug", "info", "warn", "error"]).default("info"),

    /** Whether HTTP request logging is active */
    logRequests: z.boolean().default(true),

    /** Whether to persist log entries to a local file */
    logPersist: z.boolean().default(false),

    /** Target file path for log persistence */
    logFile: z.string().optional(),
  })
  .superRefine((cfg, ctx) => {
    if (cfg.nodeEnv !== "production") return;
    if (!cfg.databaseUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["databaseUrl"],
        message: "DATABASE_URL is required in production",
      });
    }
    if (!cfg.jwtSecret || cfg.jwtSecret === "SuperSecretProductionJwtKey2026FinAi!") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["jwtSecret"],
        message: "A non-default JWT_SECRET is required in production",
      });
    }
  });

/**
 * Raw validated configuration inferred directly from the schema.
 */
export type RawApiConfig = z.infer<typeof ApiConfigSchema>;

/**
 * Enhanced configuration object containing computed helper fields.
 */
export interface ApiConfig extends RawApiConfig {
  /** Array of parsed and trimmed CORS origin URLs derived from `webUrl` */
  corsOrigins: string[];
  /** Primary web frontend base URL for password reset links and emails */
  frontendBaseUrl: string;
}
