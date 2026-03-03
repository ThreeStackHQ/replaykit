import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { jsErrors, replaySessions } from "@replaykit/db";
import { eq, and } from "drizzle-orm";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { workspaceId } = session.user;

  const errorRows = await db
    .select()
    .from(jsErrors)
    .where(and(eq(jsErrors.id, id), eq(jsErrors.workspaceId, workspaceId)))
    .limit(1);

  if (errorRows.length === 0) {
    return NextResponse.json({ error: "Error not found" }, { status: 404 });
  }

  const err = errorRows[0];

  // Collect linked session IDs
  const linkedSessionIds: string[] = [];
  if (err.correlatedSessionId) {
    const sessionRows = await db
      .select({ id: replaySessions.id, sessionId: replaySessions.sessionId })
      .from(replaySessions)
      .where(eq(replaySessions.id, err.correlatedSessionId))
      .limit(1);
    if (sessionRows.length > 0) {
      linkedSessionIds.push(sessionRows[0].id);
    }
  }

  return NextResponse.json({ error: err, linkedSessionIds });
}
