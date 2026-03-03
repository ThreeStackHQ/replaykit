import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1).default("postgresql://placeholder"),
  NEXTAUTH_SECRET: z.string().min(1).default("secret-placeholder"),
  NEXTAUTH_URL: z.string().url().optional(),
  GITHUB_ID: z.string().optional().default(""),
  GITHUB_SECRET: z.string().optional().default(""),
  GOOGLE_CLIENT_ID: z.string().optional().default(""),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(""),
  STRIPE_SECRET_KEY: z.string().optional().default(""),
  STRIPE_WEBHOOK_SECRET: z.string().optional().default(""),
  STRIPE_PRICE_STARTER: z.string().optional().default(""),
  STRIPE_PRICE_PRO: z.string().optional().default(""),
  RESEND_API_KEY: z.string().optional().default(""),
  CRON_SECRET: z.string().optional().default(""),
});

export type Env = z.infer<typeof envSchema>;

export const env = envSchema.parse(process.env);
