import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { replaySessions, sessionChunks } from "@replaykit/db";
import { eq, and } from "drizzle-orm";
import { getWorkspaceFromApiKey, isNextResponse } from "@/lib/api-auth";

const MAX_EVENTS_BYTES = 200 * 1024; // 200KB

const bodySchema = z.object({
  sessionId: z.string().min(1).max(128),
  chunkIndex: z.number().int().min(0),
  events: z.array(z.record(z.unknown())),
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

  const { sessionId, chunkIndex, events } = parsed.data;

  // Check 200KB limit
  const eventsJson = JSON.stringify(events);
  if (eventsJson.length > MAX_EVENTS_BYTES) {
    return NextResponse.json(
      { error: "Events payload exceeds 200KB limit" },
      { status: 413 },
    );
  }

  // Validate session belongs to workspace
  const sessionRows = await db
    .select()
    .from(replaySessions)
    .where(
      and(
        eq(replaySessions.sessionId, sessionId),
        eq(replaySessions.workspaceId, workspace.id),
      ),
    )
    .limit(1);

  if (sessionRows.length === 0) {
    return NextResponse.json(
      { error: "Session not found or does not belong to this workspace" },
      { status: 404 },
    );
  }

  const session = sessionRows[0];

  await db.insert(sessionChunks).values({
    sessionId: session.id,
    chunkIndex,
    events,
    expiresAt: session.expiresAt,
  });

  return NextResponse.json({}, { status: 201 });
}
