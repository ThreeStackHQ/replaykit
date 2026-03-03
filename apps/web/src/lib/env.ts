import { z } from "zod";

// In production, critical secrets must be present and non-empty.
// In development/test, safe defaults are allowed so the app can boot without a full .env.
const isProd = process.env.NODE_ENV === "production";

function requiredInProd(fieldName: string) {
  return isProd
    ? z.string().min(1, `${fieldName} is required in production`)
    : z.string().min(1).default(`dev-placeholder-${fieldName}`);
}

const envSchema = z.object({
  DATABASE_URL: requiredInProd("DATABASE_URL"),
  NEXTAUTH_SECRET: requiredInProd("NEXTAUTH_SECRET"),
  NEXTAUTH_URL: z.string().url().optional(),

  // OAuth — optional in both envs (app supports multiple providers)
  GITHUB_ID: z.string().optional().default(""),
  GITHUB_SECRET: z.string().optional().default(""),
  GOOGLE_CLIENT_ID: z.string().optional().default(""),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(""),

  // Stripe — required in production
  STRIPE_SECRET_KEY: isProd
    ? z.string().min(1, "STRIPE_SECRET_KEY is required in production")
    : z.string().optional().default(""),
  STRIPE_WEBHOOK_SECRET: isProd
    ? z.string().min(1, "STRIPE_WEBHOOK_SECRET is required in production")
    : z.string().optional().default(""),
  STRIPE_PRICE_STARTER: z.string().optional().default(""),
  STRIPE_PRICE_PRO: z.string().optional().default(""),

  // Resend — optional (emails silently skipped when absent)
  RESEND_API_KEY: z.string().optional().default(""),

  // Cron secret — required in production to protect cleanup endpoint
  CRON_SECRET: isProd
    ? z.string().min(16, "CRON_SECRET must be at least 16 chars in production")
    : z.string().optional().default("dev-cron-secret"),
});

export type Env = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const missing = parsed.error.issues.map((i) => `  • ${i.path.join(".")}: ${i.message}`).join("\n");
  throw new Error(`[env] Invalid environment variables:\n${missing}`);
}

export const env: Env = parsed.data;
