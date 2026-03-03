import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  uuid,
  jsonb,
  primaryKey,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// ── NextAuth Tables ─────────────────────────────────────────────────────────
export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
});

export const accounts = pgTable(
  "accounts",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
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
  },
  (t) => ({
    pk: primaryKey({ columns: [t.provider, t.providerAccountId] }),
  }),
);

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.identifier, t.token] }),
  }),
);

// ── Workspaces ───────────────────────────────────────────────────────────────
export const workspaces = pgTable("workspaces", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  apiKey: text("api_key").notNull().unique(), // rk_live_ + nanoid(32), stored plain
  plan: text("plan").notNull().default("free"), // free | starter | pro
  sessionsThisMonth: integer("sessions_this_month").notNull().default(0),
  monthResetAt: timestamp("month_reset_at").notNull().defaultNow(),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── Sites ────────────────────────────────────────────────────────────────────
export const sites = pgTable("sites", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  domain: text("domain").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── Replay Sessions ──────────────────────────────────────────────────────────
export const replaySessions = pgTable(
  "replay_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    siteId: uuid("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    sessionId: text("session_id").notNull(), // unique string from tracker
    userAgent: text("user_agent"),
    ip: text("ip"),
    startedAt: timestamp("started_at").notNull().defaultNow(),
    duration: integer("duration"), // seconds
    pageCount: integer("page_count").notNull().default(0),
    hasErrors: boolean("has_errors").notNull().default(false),
    hasRageClicks: boolean("has_rage_clicks").notNull().default(false),
    expiresAt: timestamp("expires_at").notNull(), // TTL: free=7d, starter=30d, pro=90d
  },
  (t) => ({
    sessionIdUnique: uniqueIndex("replay_sessions_session_id_unique").on(t.sessionId),
  }),
);

// ── Session Chunks (chunked rrweb events) ────────────────────────────────────
export const sessionChunks = pgTable("session_chunks", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id")
    .notNull()
    .references(() => replaySessions.id, { onDelete: "cascade" }),
  chunkIndex: integer("chunk_index").notNull(),
  events: jsonb("events").notNull(), // rrweb event array
  expiresAt: timestamp("expires_at").notNull(), // matches parent session expiresAt
});

// ── JS Errors ────────────────────────────────────────────────────────────────
export const jsErrors = pgTable("js_errors", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  siteId: uuid("site_id")
    .notNull()
    .references(() => sites.id, { onDelete: "cascade" }),
  message: text("message").notNull(),
  url: text("url").notNull(),
  lineNo: integer("line_no").notNull(),
  colNo: integer("col_no").notNull(),
  stack: text("stack"),
  count: integer("count").notNull().default(1),
  firstSeenAt: timestamp("first_seen_at").notNull().defaultNow(),
  lastSeenAt: timestamp("last_seen_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
  correlatedSessionId: uuid("correlated_session_id").references(
    () => replaySessions.id,
    { onDelete: "set null" },
  ),
});

// ── Subscriptions ─────────────────────────────────────────────────────────────
export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  stripeCustomerId: text("stripe_customer_id").notNull(),
  stripeSubscriptionId: text("stripe_subscription_id").notNull(),
  plan: text("plan").notNull(),
  status: text("status").notNull(),
  currentPeriodEnd: timestamp("current_period_end").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
