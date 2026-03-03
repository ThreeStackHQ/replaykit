import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { replaySessions, sessionChunks } from "@replaykit/db";
import { eq, and, asc, gte } from "drizzle-orm";

type Params = { params: Promise<{ id: string }> };

const querySchema = z.object({
  fromChunk: z.coerce.number().int().min(0).default(0),
});

// GET /api/sessions/[id]/events — flat events array for replay player
export async function GET(request: NextRequest, { params }: Params): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { workspaceId } = session.user;

  // Validate ownership
  const sessionRows = await db
    .select({ id: replaySessions.id })
    .from(replaySessions)
    .where(and(eq(replaySessions.id, id), eq(replaySessions.workspaceId, workspaceId)))
    .limit(1);

  if (sessionRows.length === 0) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const sp = Object.fromEntries(request.nextUrl.searchParams.entries());
  const { fromChunk } = querySchema.parse(sp);

  const chunks = await db
    .select()
    .from(sessionChunks)
    .where(
      and(
        eq(sessionChunks.sessionId, id),
        gte(sessionChunks.chunkIndex, fromChunk),
      ),
    )
    .orderBy(asc(sessionChunks.chunkIndex))
    .limit(20); // page 20 chunks at a time

  // Flatten all events into a single array
  const events = chunks.flatMap((c) => {
    const raw = c.events;
    if (Array.isArray(raw)) return raw;
    return [];
  });

  const hasMore = chunks.length === 20;
  const nextChunk = hasMore ? chunks[chunks.length - 1].chunkIndex + 1 : null;

  return NextResponse.json({ events, nextChunk });
}
