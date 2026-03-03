import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sessionChunks, jsErrors, replaySessions } from "@replaykit/db";
import { lt } from "drizzle-orm";
import { env } from "@/lib/env";

export async function GET(request: NextRequest): Promise<NextResponse> {
  // Require Authorization: Bearer ${CRON_SECRET}
  const authHeader = request.headers.get("authorization");
  const expectedToken = `Bearer ${env.CRON_SECRET}`;

  if (!env.CRON_SECRET || authHeader !== expectedToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();

  // Delete expired session chunks first (FK dependency)
  const deletedChunks = await db
    .delete(sessionChunks)
    .where(lt(sessionChunks.expiresAt, now))
    .returning({ id: sessionChunks.id });

  // Delete expired JS errors
  const deletedErrors = await db
    .delete(jsErrors)
    .where(lt(jsErrors.expiresAt, now))
    .returning({ id: jsErrors.id });

  // Delete expired replay sessions (cascades remaining chunks)
  const deletedSessions = await db
    .delete(replaySessions)
    .where(lt(replaySessions.expiresAt, now))
    .returning({ id: replaySessions.id });

  const result = {
    deleted: {
      chunks: deletedChunks.length,
      errors: deletedErrors.length,
      sessions: deletedSessions.length,
    },
  };

  console.log("[cron/cleanup]", result);
  return NextResponse.json(result);
}
