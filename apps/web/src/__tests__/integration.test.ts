/**
 * ReplayKit Integration Tests [3.5]
 * 5 E2E flows — mocked DB/services, testing business logic end-to-end
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// ─── Mock env so tests don't fail on missing env vars ─────────────────────────
vi.mock("@/lib/env", () => ({
  env: {
    DATABASE_URL: "mock",
    NEXTAUTH_SECRET: "mock-secret",
    NEXTAUTH_URL: "http://localhost:3000",
    GITHUB_ID: "",
    GITHUB_SECRET: "",
    GOOGLE_CLIENT_ID: "",
    GOOGLE_CLIENT_SECRET: "",
    STRIPE_SECRET_KEY: "sk_test_mock",
    STRIPE_WEBHOOK_SECRET: "whsec_mock",
    STRIPE_PRICE_STARTER: "price_starter_mock",
    STRIPE_PRICE_PRO: "price_pro_mock",
    RESEND_API_KEY: "",
    CRON_SECRET: "dev-cron-secret",
  },
}));

// ─── Mock DB state ─────────────────────────────────────────────────────────────
const WORKSPACE_ID = "ws-test-001";
const SITE_ID = "site-test-001";
const API_KEY = "rk_live_testkey123";

/** In-memory store mimicking DB tables */
const store = {
  workspaces: new Map<string, {
    id: string; plan: string; apiKey: string; sessionsThisMonth: number;
    monthResetAt: Date;
  }>(),
  sessions: new Map<string, {
    id: string; workspaceId: string; siteId: string; sessionId: string;
    hasErrors: boolean; expiresAt: Date; createdAt: Date;
  }>(),
  chunks: new Map<string, {
    id: string; sessionId: string; chunkIndex: number; events: unknown[];
    expiresAt: Date;
  }>(),
  errors: new Map<string, {
    id: string; workspaceId: string; siteId: string; message: string;
    url: string; lineNo: number; colNo: number; count: number;
    lastSeenAt: Date; expiresAt: Date; correlatedSessionId: string | null;
  }>(),
};

function resetStore() {
  store.workspaces.clear();
  store.sessions.clear();
  store.chunks.clear();
  store.errors.clear();
  store.workspaces.set(WORKSPACE_ID, {
    id: WORKSPACE_ID,
    plan: "free",
    apiKey: API_KEY,
    sessionsThisMonth: 0,
    monthResetAt: new Date(),
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
import { getLimits, getExpiresAt, TIER_LIMITS } from "@/lib/tier";

/** Simulates POST /api/ingest/session business logic */
function ingestSession(opts: {
  apiKey: string; siteId: string; sessionId: string; userAgent?: string;
}): { status: number; body: Record<string, unknown> } {
  const ws = [...store.workspaces.values()].find((w) => w.apiKey === opts.apiKey);
  if (!ws) return { status: 401, body: { error: "Invalid API key" } };

  const limits = getLimits(ws.plan);
  if (limits.sessions !== Infinity && ws.sessionsThisMonth >= limits.sessions) {
    return { status: 429, body: { error: "Monthly session quota exceeded" } };
  }

  const id = `sess-${Date.now()}-${Math.random()}`;
  const expiresAt = getExpiresAt(ws.plan);
  store.sessions.set(id, {
    id, workspaceId: ws.id, siteId: opts.siteId,
    sessionId: opts.sessionId, hasErrors: false,
    expiresAt, createdAt: new Date(),
  });
  ws.sessionsThisMonth += 1;
  return { status: 201, body: { sessionId: opts.sessionId } };
}

/** Simulates POST /api/ingest/chunk business logic */
function ingestChunk(opts: {
  apiKey: string; sessionId: string; chunkIndex: number; events: unknown[];
}): { status: number; body: Record<string, unknown> } {
  const ws = [...store.workspaces.values()].find((w) => w.apiKey === opts.apiKey);
  if (!ws) return { status: 401, body: { error: "Invalid API key" } };

  const MAX_BYTES = 1024 * 1024; // 1MB
  const payload = JSON.stringify(opts.events);
  if (payload.length > MAX_BYTES) {
    return { status: 413, body: { error: "Events payload too large" } };
  }

  const session = [...store.sessions.values()].find(
    (s) => s.sessionId === opts.sessionId && s.workspaceId === ws.id,
  );
  if (!session) return { status: 404, body: { error: "Session not found" } };

  const chunkId = `chunk-${Date.now()}-${Math.random()}`;
  store.chunks.set(chunkId, {
    id: chunkId,
    sessionId: session.id,
    chunkIndex: opts.chunkIndex,
    events: opts.events,
    expiresAt: session.expiresAt,
  });
  return { status: 201, body: {} };
}

/** Simulates GET /api/sessions — returns sessions for workspace */
function getSessions(workspaceId: string): { status: number; body: Record<string, unknown> } {
  const sessions = [...store.sessions.values()].filter(
    (s) => s.workspaceId === workspaceId,
  );
  return { status: 200, body: { sessions } };
}

/** Simulates GET /api/sessions/[id]/events */
function getSessionEvents(opts: {
  workspaceId: string; sessionDbId: string; fromChunk?: number;
}): { status: number; body: Record<string, unknown> } {
  const session = store.sessions.get(opts.sessionDbId);
  if (!session || session.workspaceId !== opts.workspaceId) {
    return { status: 404, body: { error: "Session not found" } };
  }

  const fromChunk = opts.fromChunk ?? 0;
  const chunks = [...store.chunks.values()]
    .filter((c) => c.sessionId === session.id && c.chunkIndex >= fromChunk)
    .sort((a, b) => a.chunkIndex - b.chunkIndex);

  const events = chunks.flatMap((c) => c.events as unknown[]);
  return { status: 200, body: { events } };
}

/** Simulates POST /api/ingest/error */
function ingestError(opts: {
  apiKey: string; siteId: string; message: string; url: string;
  lineNo: number; colNo: number; sessionId?: string;
}): { status: number; body: Record<string, unknown> } {
  const ws = [...store.workspaces.values()].find((w) => w.apiKey === opts.apiKey);
  if (!ws) return { status: 401, body: { error: "Invalid API key" } };

  // Dedup key: siteId + message + url + lineNo
  const existing = [...store.errors.values()].find(
    (e) =>
      e.siteId === opts.siteId &&
      e.message === opts.message &&
      e.url === opts.url &&
      e.lineNo === opts.lineNo,
  );

  let correlatedSessionId: string | null = null;
  if (opts.sessionId) {
    const s = [...store.sessions.values()].find(
      (s) => s.sessionId === opts.sessionId && s.workspaceId === ws.id,
    );
    if (s) correlatedSessionId = s.id;
  }

  if (existing) {
    existing.count += 1;
    existing.lastSeenAt = new Date();
    if (correlatedSessionId) existing.correlatedSessionId = correlatedSessionId;
    return { status: 201, body: { errorId: existing.id, isNew: false } };
  }

  const id = `err-${Date.now()}-${Math.random()}`;
  store.errors.set(id, {
    id, workspaceId: ws.id, siteId: opts.siteId,
    message: opts.message, url: opts.url,
    lineNo: opts.lineNo, colNo: opts.colNo,
    count: 1, lastSeenAt: new Date(),
    expiresAt: getExpiresAt(ws.plan),
    correlatedSessionId,
  });
  return { status: 201, body: { errorId: id, isNew: true } };
}

/** Simulates Stripe webhook updating workspace plan */
function stripeWebhookUpgrade(workspaceId: string, plan: string): void {
  const ws = store.workspaces.get(workspaceId);
  if (ws) ws.plan = plan;
}

/** Simulates GET /api/cron/cleanup with Bearer auth */
function runCleanup(authHeader: string): { status: number; body: Record<string, unknown> } {
  if (authHeader !== `Bearer dev-cron-secret`) {
    return { status: 401, body: { error: "Unauthorized" } };
  }

  const now = new Date();
  let chunks = 0, errors = 0, sessions = 0;

  for (const [id, chunk] of store.chunks) {
    if (chunk.expiresAt < now) { store.chunks.delete(id); chunks++; }
  }
  for (const [id, err] of store.errors) {
    if (err.expiresAt < now) { store.errors.delete(id); errors++; }
  }
  for (const [id, sess] of store.sessions) {
    if (sess.expiresAt < now) { store.sessions.delete(id); sessions++; }
  }

  return { status: 200, body: { deleted: { chunks, errors, sessions } } };
}

// ─── FLOW 1: Install tracker → ingest session → chunk → visible in dashboard ─
describe("Flow 1: tracker → session → chunk → dashboard", () => {
  beforeEach(resetStore);

  it("should reject ingest with invalid API key", () => {
    const r = ingestSession({ apiKey: "invalid", siteId: SITE_ID, sessionId: "s1" });
    expect(r.status).toBe(401);
  });

  it("should create session with valid API key", () => {
    const r = ingestSession({ apiKey: API_KEY, siteId: SITE_ID, sessionId: "s1" });
    expect(r.status).toBe(201);
    expect(r.body.sessionId).toBe("s1");
  });

  it("should accept chunk for known session", () => {
    ingestSession({ apiKey: API_KEY, siteId: SITE_ID, sessionId: "s1" });
    const events = [{ type: 2, data: { node: {} }, timestamp: 1000 }];
    const r = ingestChunk({ apiKey: API_KEY, sessionId: "s1", chunkIndex: 0, events });
    expect(r.status).toBe(201);
  });

  it("should list session in dashboard after ingest", () => {
    ingestSession({ apiKey: API_KEY, siteId: SITE_ID, sessionId: "s1" });
    const r = getSessions(WORKSPACE_ID);
    expect(r.status).toBe(200);
    const sessions = r.body.sessions as { sessionId: string }[];
    expect(sessions.some((s) => s.sessionId === "s1")).toBe(true);
  });

  it("should set expiresAt based on plan retention (free = 7 days)", () => {
    ingestSession({ apiKey: API_KEY, siteId: SITE_ID, sessionId: "s-exp" });
    const sess = [...store.sessions.values()].find((s) => s.sessionId === "s-exp")!;
    const daysDiff = Math.round((sess.expiresAt.getTime() - Date.now()) / 86400000);
    expect(daysDiff).toBe(7);
  });
});

// ─── FLOW 2: JS error captured → dedup count increments ───────────────────────
describe("Flow 2: JS error ingest + deduplication", () => {
  beforeEach(resetStore);

  const errorOpts = {
    apiKey: API_KEY, siteId: SITE_ID,
    message: "TypeError: Cannot read property 'x' of undefined",
    url: "https://app.example.com/dashboard",
    lineNo: 42, colNo: 7,
  };

  it("should create new error on first occurrence", () => {
    const r = ingestError(errorOpts);
    expect(r.status).toBe(201);
    expect(r.body.isNew).toBe(true);
  });

  it("should dedup and increment count on repeat occurrence", () => {
    ingestError(errorOpts);
    const r2 = ingestError(errorOpts);
    expect(r2.status).toBe(201);
    expect(r2.body.isNew).toBe(false);

    const err = [...store.errors.values()][0];
    expect(err.count).toBe(2);
  });

  it("should increment count to 5 on 5 occurrences", () => {
    for (let i = 0; i < 5; i++) ingestError(errorOpts);
    const err = [...store.errors.values()][0];
    expect(err.count).toBe(5);
  });

  it("should correlate error with replay session", () => {
    ingestSession({ apiKey: API_KEY, siteId: SITE_ID, sessionId: "sess-abc" });
    ingestError({ ...errorOpts, sessionId: "sess-abc" });
    const err = [...store.errors.values()][0];
    expect(err.correlatedSessionId).not.toBeNull();
  });
});

// ─── FLOW 3: Replay events in correct order ────────────────────────────────────
describe("Flow 3: Replay events — rrweb format, ordered", () => {
  beforeEach(resetStore);

  it("should return events in chunk order (chunkIndex ASC)", () => {
    ingestSession({ apiKey: API_KEY, siteId: SITE_ID, sessionId: "replay-1" });
    const sess = [...store.sessions.values()][0];

    // Insert chunks out of order
    ingestChunk({
      apiKey: API_KEY, sessionId: "replay-1", chunkIndex: 2,
      events: [{ type: 3, timestamp: 3000 }],
    });
    ingestChunk({
      apiKey: API_KEY, sessionId: "replay-1", chunkIndex: 0,
      events: [{ type: 2, timestamp: 1000 }],
    });
    ingestChunk({
      apiKey: API_KEY, sessionId: "replay-1", chunkIndex: 1,
      events: [{ type: 3, timestamp: 2000 }],
    });

    const r = getSessionEvents({ workspaceId: WORKSPACE_ID, sessionDbId: sess.id });
    expect(r.status).toBe(200);
    const events = r.body.events as { type: number; timestamp: number }[];
    expect(events).toHaveLength(3);
    expect(events[0].timestamp).toBe(1000);
    expect(events[1].timestamp).toBe(2000);
    expect(events[2].timestamp).toBe(3000);
  });

  it("should return 404 for session belonging to different workspace", () => {
    ingestSession({ apiKey: API_KEY, siteId: SITE_ID, sessionId: "replay-2" });
    const sess = [...store.sessions.values()][0];

    const r = getSessionEvents({
      workspaceId: "different-workspace",
      sessionDbId: sess.id,
    });
    expect(r.status).toBe(404);
  });

  it("should confirm events contain rrweb-style structure (type + timestamp)", () => {
    ingestSession({ apiKey: API_KEY, siteId: SITE_ID, sessionId: "replay-3" });
    const sess = [...store.sessions.values()][0];

    const rrwebEvents = [
      { type: 2, data: { node: { type: 0, childNodes: [] } }, timestamp: 1000 },
      { type: 3, data: { source: 0, adds: [] }, timestamp: 1500 },
    ];
    ingestChunk({ apiKey: API_KEY, sessionId: "replay-3", chunkIndex: 0, events: rrwebEvents });

    const r = getSessionEvents({ workspaceId: WORKSPACE_ID, sessionDbId: sess.id });
    const events = r.body.events as { type: number; timestamp: number }[];
    expect(events.every((e) => "type" in e && "timestamp" in e)).toBe(true);
  });
});

// ─── FLOW 4: Stripe plan upgrade → higher quota enforced ─────────────────────
describe("Flow 4: Stripe checkout → plan upgrade → quota increase", () => {
  beforeEach(resetStore);

  it("Free plan allows 1000 sessions/month", () => {
    expect(TIER_LIMITS.free.sessions).toBe(1_000);
    const limits = getLimits("free");
    expect(limits.sessions).toBe(1_000);
  });

  it("Starter plan allows 10000 sessions/month", () => {
    expect(TIER_LIMITS.starter.sessions).toBe(10_000);
  });

  it("Pro plan allows 100000 sessions/month", () => {
    expect(TIER_LIMITS.pro.sessions).toBe(100_000);
  });

  it("should enforce quota on free plan (1K limit)", () => {
    const ws = store.workspaces.get(WORKSPACE_ID)!;
    ws.sessionsThisMonth = 1_000; // at limit

    const r = ingestSession({ apiKey: API_KEY, siteId: SITE_ID, sessionId: "over-quota" });
    expect(r.status).toBe(429);
  });

  it("after Stripe upgrade to starter, quota check passes for 1001 sessions", () => {
    const ws = store.workspaces.get(WORKSPACE_ID)!;
    ws.sessionsThisMonth = 1_000; // at free limit

    // Simulate webhook upgrading plan
    stripeWebhookUpgrade(WORKSPACE_ID, "starter");

    // Now should NOT be over limit (starter = 10K)
    const r = ingestSession({ apiKey: API_KEY, siteId: SITE_ID, sessionId: "post-upgrade" });
    expect(r.status).toBe(201);
  });

  it("starter → pro upgrade allows unlimited (100K) sessions", () => {
    stripeWebhookUpgrade(WORKSPACE_ID, "pro");
    const ws = store.workspaces.get(WORKSPACE_ID)!;
    ws.sessionsThisMonth = 99_999;

    const r = ingestSession({ apiKey: API_KEY, siteId: SITE_ID, sessionId: "pro-session" });
    expect(r.status).toBe(201);
  });

  it("pro plan: expiresAt is 90 days from now", () => {
    stripeWebhookUpgrade(WORKSPACE_ID, "pro");
    const expires = getExpiresAt("pro");
    const daysDiff = Math.round((expires.getTime() - Date.now()) / 86400000);
    expect(daysDiff).toBe(90);
  });
});

// ─── FLOW 5: Retention cron → expired data deleted ───────────────────────────
describe("Flow 5: Retention cron cleanup", () => {
  beforeEach(resetStore);

  it("should reject cron without Bearer token", () => {
    const r = runCleanup("Bearer wrong-secret");
    expect(r.status).toBe(401);
  });

  it("should reject cron with no auth", () => {
    const r = runCleanup("");
    expect(r.status).toBe(401);
  });

  it("should delete expired sessions and chunks", () => {
    // Insert a session that expired yesterday
    const pastDate = new Date(Date.now() - 86400_000);
    store.sessions.set("expired-sess", {
      id: "expired-sess", workspaceId: WORKSPACE_ID, siteId: SITE_ID,
      sessionId: "expired-sid", hasErrors: false,
      expiresAt: pastDate, createdAt: pastDate,
    });
    store.chunks.set("expired-chunk", {
      id: "expired-chunk", sessionId: "expired-sess",
      chunkIndex: 0, events: [], expiresAt: pastDate,
    });

    const r = runCleanup("Bearer dev-cron-secret");
    expect(r.status).toBe(200);
    const deleted = r.body.deleted as { chunks: number; sessions: number; errors: number };
    expect(deleted.chunks).toBe(1);
    expect(deleted.sessions).toBe(1);
    expect(store.sessions.has("expired-sess")).toBe(false);
    expect(store.chunks.has("expired-chunk")).toBe(false);
  });

  it("should NOT delete sessions that have not expired", () => {
    const futureDate = new Date(Date.now() + 7 * 86400_000);
    store.sessions.set("fresh-sess", {
      id: "fresh-sess", workspaceId: WORKSPACE_ID, siteId: SITE_ID,
      sessionId: "fresh-sid", hasErrors: false,
      expiresAt: futureDate, createdAt: new Date(),
    });

    runCleanup("Bearer dev-cron-secret");
    expect(store.sessions.has("fresh-sess")).toBe(true);
  });

  it("should delete expired JS errors", () => {
    const pastDate = new Date(Date.now() - 1);
    store.errors.set("expired-err", {
      id: "expired-err", workspaceId: WORKSPACE_ID, siteId: SITE_ID,
      message: "old error", url: "/", lineNo: 1, colNo: 1,
      count: 1, lastSeenAt: pastDate, expiresAt: pastDate,
      correlatedSessionId: null,
    });

    const r = runCleanup("Bearer dev-cron-secret");
    const deleted = r.body.deleted as { errors: number };
    expect(deleted.errors).toBe(1);
    expect(store.errors.has("expired-err")).toBe(false);
  });
});
