import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { sites, replaySessions, workspaces } from "@replaykit/db";
import { eq, and, sql } from "drizzle-orm";
import { getWorkspaceFromApiKey, isNextResponse } from "@/lib/api-auth";
import { getLimits, getExpiresAt } from "@/lib/tier";

const bodySchema = z.object({
  siteId: z.string().uuid(),
  sessionId: z.string().min(1).max(128),
  userAgent: z.string().optional(),
  ip: z.string().optional(),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  // API key auth
  const authResult = await getWorkspaceFromApiKey(request);
  if (isNextResponse(authResult)) return authResult;
  const { workspace } = authResult;

  // Parse body
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { siteId, sessionId, userAgent, ip } = parsed.data;

  // Validate site belongs to workspace
  const siteRows = await db
    .select()
    .from(sites)
    .where(and(eq(sites.id, siteId), eq(sites.workspaceId, workspace.id)))
    .limit(1);

  if (siteRows.length === 0) {
    return NextResponse.json(
      { error: "Site not found or does not belong to this workspace" },
      { status: 404 },
    );
  }

  // Check monthly quota (reset if past month boundary)
  const now = new Date();
  const resetDate = workspace.monthResetAt;
  let sessionsThisMonth = workspace.sessionsThisMonth;

  if (
    now.getFullYear() > resetDate.getFullYear() ||
    now.getMonth() > resetDate.getMonth()
  ) {
    // Reset counter
    await db
      .update(workspaces)
      .set({ sessionsThisMonth: 0, monthResetAt: now })
      .where(eq(workspaces.id, workspace.id));
    sessionsThisMonth = 0;
  }

  const limits = getLimits(workspace.plan);
  if (limits.sessions !== Infinity && sessionsThisMonth >= limits.sessions) {
    return NextResponse.json(
      { error: "Monthly session quota exceeded" },
      { status: 429 },
    );
  }

  // Create session
  const expiresAt = getExpiresAt(workspace.plan);

  const [session] = await db
    .insert(replaySessions)
    .values({
      workspaceId: workspace.id,
      siteId,
      sessionId,
      userAgent: userAgent ?? null,
      ip: ip ?? null,
      expiresAt,
    })
    .onConflictDoNothing()
    .returning();

  if (!session) {
    // sessionId already exists — return existing
    const existing = await db
      .select()
      .from(replaySessions)
      .where(eq(replaySessions.sessionId, sessionId))
      .limit(1);
    return NextResponse.json({ sessionId: existing[0]?.sessionId ?? sessionId }, { status: 200 });
  }

  // Increment counter
  await db
    .update(workspaces)
    .set({ sessionsThisMonth: sql`${workspaces.sessionsThisMonth} + 1` })
    .where(eq(workspaces.id, workspace.id));

  return NextResponse.json({ sessionId: session.sessionId }, { status: 201 });
}
