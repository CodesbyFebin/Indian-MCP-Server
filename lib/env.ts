import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_URL: z.string().url().default("http://localhost:3000"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().optional(),
  AUTH_SERVER_URL: z.string().url().default("https://auth.mcpserver.in"),
  MCP_DEMO_TOKEN: z.string().min(8).optional(),
  REGION_LOCK: z.string().default("asia-south1"),
  DATA_RESIDENCY_ENFORCED: z
    .string()
    .default("true")
    .transform((v) => v !== "false"),
  UPSTASH_REDIS_REST_URL: z.string().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(120),
  SESSION_SECRET: z.string().min(8).optional(),
});

export type Env = z.infer<typeof schema>;

let cached: Env | null = null;

/**
 * Validated, typed environment. Parsed once per process; a malformed value
 * fails fast at boot instead of surfacing as an undefined deep in a request.
 */
export function env(): Env {
  if (cached) return cached;
  const parsed = schema.safeParse({
    NEXT_PUBLIC_URL: process.env.NEXT_PUBLIC_URL,
    NODE_ENV: process.env.NODE_ENV,
    DATABASE_URL: process.env.DATABASE_URL || undefined,
    AUTH_SERVER_URL: process.env.AUTH_SERVER_URL,
    MCP_DEMO_TOKEN: process.env.MCP_DEMO_TOKEN || undefined,
    REGION_LOCK: process.env.REGION_LOCK,
    DATA_RESIDENCY_ENFORCED: process.env.DATA_RESIDENCY_ENFORCED,
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL || undefined,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN || undefined,
    RATE_LIMIT_WINDOW_MS: process.env.RATE_LIMIT_WINDOW_MS,
    RATE_LIMIT_MAX: process.env.RATE_LIMIT_MAX,
    SESSION_SECRET: process.env.SESSION_SECRET || undefined,
  });
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid environment: ${detail}`);
  }
  cached = parsed.data;
  return cached;
}

export const siteUrl = (): string =>
  process.env.NEXT_PUBLIC_URL ?? "http://localhost:3000";

export const hasDatabase = (): boolean => Boolean(process.env.DATABASE_URL);
