import { pgTable, text, timestamp, integer, boolean, uuid, jsonb, bigint } from "drizzle-orm/pg-core";

// ── NextAuth Tables ─────────────────────────────────────────────────────────
export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
});

export const accounts = pgTable("accounts", {
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  provider: text("provider").notNull(),
  providerAccountId: text("provider_account_id").notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: integer("expires_at"),
  token_type: text("token_type"),
  scope: text("scope"),
  id_token: text("id_token"),
  session_state: text("session_state"),
});

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable("verification_tokens", {
  identifier: text("identifier").notNull(),
  token: text("token").notNull(),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

// ── Workspaces ───────────────────────────────────────────────────────────────
export const workspaces = pgTable("workspaces", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  userId: text("user_id").notNull(),
  apiKey: text("api_key").notNull().unique(), // SHA-256 hashed
  plan: text("plan").notNull().default("free"), // free | starter | pro
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  sessionsThisMonth: integer("sessions_this_month").notNull().default(0),
  sessionsResetAt: timestamp("sessions_reset_at").notNull().defaultNow(),
  apiKeyRevealedAt: timestamp("api_key_revealed_at"),
  digestOptOut: boolean("digest_opt_out").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── Sites ────────────────────────────────────────────────────────────────────
export const sites = pgTable("sites", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  domain: text("domain").notNull(), // e.g. "app.example.com"
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── Replay Sessions ──────────────────────────────────────────────────────────
export const replaySessions = pgTable("replay_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  siteId: uuid("site_id").notNull().references(() => sites.id, { onDelete: "cascade" }),
  workspaceId: uuid("workspace_id").notNull(),
  visitorId: text("visitor_id").notNull(),  // anonymous, stable per browser
  startedAt: timestamp("started_at").notNull().defaultNow(),
  endedAt: timestamp("ended_at"),
  durationMs: integer("duration_ms"),
  entryUrl: text("entry_url"),
  exitUrl: text("exit_url"),
  pageCount: integer("page_count").notNull().default(1),
  clickCount: integer("click_count").notNull().default(0),
  errorCount: integer("error_count").notNull().default(0),
  rageClickCount: integer("rage_click_count").notNull().default(0),
  userAgent: text("user_agent"),
  country: text("country"),
  expiresAt: timestamp("expires_at").notNull(), // hard TTL for auto-cleanup
});

// ── Session Events (chunked) ─────────────────────────────────────────────────
export const sessionChunks = pgTable("session_chunks", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id").notNull().references(() => replaySessions.id, { onDelete: "cascade" }),
  workspaceId: uuid("workspace_id").notNull(),
  chunkIndex: integer("chunk_index").notNull(),
  events: jsonb("events").notNull(), // rrweb event array (compressed in app layer)
  byteSize: integer("byte_size").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── JS Errors ────────────────────────────────────────────────────────────────
export const jsErrors = pgTable("js_errors", {
  id: uuid("id").primaryKey().defaultRandom(),
  siteId: uuid("site_id").notNull(),
  workspaceId: uuid("workspace_id").notNull(),
  sessionId: uuid("session_id"),  // nullable: may occur before session starts
  message: text("message").notNull(),
  stack: text("stack"),
  url: text("url"),
  line: integer("line"),
  col: integer("col"),
  count: integer("count").notNull().default(1), // deduplication count
  firstSeenAt: timestamp("first_seen_at").notNull().defaultNow(),
  lastSeenAt: timestamp("last_seen_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
});

// ── Subscriptions ─────────────────────────────────────────────────────────────
export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  stripeSubscriptionId: text("stripe_subscription_id").notNull(),
  plan: text("plan").notNull(),
  status: text("status").notNull(),
  currentPeriodEnd: timestamp("current_period_end").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
