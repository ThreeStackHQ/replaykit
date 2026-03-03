import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { replaySessions, sessionChunks, workspaces } from "@replaykit/db";
import { eq, and, asc, sql } from "drizzle-orm";

type Params = { params: Promise<{ id: string }> };

// GET /api/sessions/[id] — full session with chunks
export async function GET(_request: NextRequest, { params }: Params): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { workspaceId } = session.user;

  const sessionRows = await db
    .select()
    .from(replaySessions)
    .where(and(eq(replaySessions.id, id), eq(replaySessions.workspaceId, workspaceId)))
    .limit(1);

  if (sessionRows.length === 0) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const chunks = await db
    .select()
    .from(sessionChunks)
    .where(eq(sessionChunks.sessionId, id))
    .orderBy(asc(sessionChunks.chunkIndex));

  return NextResponse.json({ session: sessionRows[0], chunks });
}

// DELETE /api/sessions/[id]
export async function DELETE(_request: NextRequest, { params }: Params): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { workspaceId } = session.user;

  const sessionRows = await db
    .select()
    .from(replaySessions)
    .where(and(eq(replaySessions.id, id), eq(replaySessions.workspaceId, workspaceId)))
    .limit(1);

  if (sessionRows.length === 0) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  // Cascade delete (session_chunks FK has onDelete cascade)
  await db.delete(replaySessions).where(eq(replaySessions.id, id));

  // Decrement sessionsThisMonth
  await db
    .update(workspaces)
    .set({
      sessionsThisMonth: sql`GREATEST(${workspaces.sessionsThisMonth} - 1, 0)`,
    })
    .where(eq(workspaces.id, workspaceId));

  return NextResponse.json({ success: true });
}
