import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { jsErrors, replaySessions, sites } from "@replaykit/db";
import { eq, and, sql } from "drizzle-orm";
import { getWorkspaceFromApiKey, isNextResponse } from "@/lib/api-auth";
import { getExpiresAt } from "@/lib/tier";

const bodySchema = z.object({
  siteId: z.string().uuid(),
  message: z.string().min(1).max(1000),
  url: z.string().max(2000),
  lineNo: z.number().int().min(0),
  colNo: z.number().int().min(0),
  stack: z.string().optional(),
  sessionId: z.string().optional(), // tracker sessionId string
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  const authResult = await getWorkspaceFromApiKey(request);
  if (isNextResponse(authResult)) return authResult;
  const { workspace } = authResult;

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

  const { siteId, message, url, lineNo, colNo, stack, sessionId } = parsed.data;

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

  // Resolve correlated replay session (if sessionId string provided)
  let correlatedSessionId: string | null = null;
  if (sessionId) {
    const sessionRows = await db
      .select({ id: replaySessions.id })
      .from(replaySessions)
      .where(
        and(
          eq(replaySessions.sessionId, sessionId),
          eq(replaySessions.workspaceId, workspace.id),
        ),
      )
      .limit(1);

    if (sessionRows.length > 0) {
      correlatedSessionId = sessionRows[0].id;

      // Mark replay session as having errors
      await db
        .update(replaySessions)
        .set({ hasErrors: true })
        .where(eq(replaySessions.id, correlatedSessionId));
    }
  }

  // Check for existing error (dedup on siteId + message + url + lineNo)
  const existing = await db
    .select()
    .from(jsErrors)
    .where(
      and(
        eq(jsErrors.siteId, siteId),
        eq(jsErrors.message, message),
        eq(jsErrors.url, url),
        eq(jsErrors.lineNo, lineNo),
      ),
    )
    .limit(1);

  const now = new Date();

  if (existing.length > 0) {
    const err = existing[0];
    await db
      .update(jsErrors)
      .set({
        count: sql`${jsErrors.count} + 1`,
        lastSeenAt: now,
        ...(correlatedSessionId ? { correlatedSessionId } : {}),
      })
      .where(eq(jsErrors.id, err.id));

    return NextResponse.json({ errorId: err.id, isNew: false }, { status: 201 });
  }

  // New error
  const expiresAt = getExpiresAt(workspace.plan);
  const [newErr] = await db
    .insert(jsErrors)
    .values({
      workspaceId: workspace.id,
      siteId,
      message,
      url,
      lineNo,
      colNo,
      stack: stack ?? null,
      expiresAt,
      correlatedSessionId,
    })
    .returning();

  return NextResponse.json({ errorId: newErr.id, isNew: true }, { status: 201 });
}
