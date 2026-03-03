import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { sites } from "@replaykit/db";
import { eq, and } from "drizzle-orm";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_request: NextRequest, { params }: Params): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { workspaceId } = session.user;

  // Verify ownership (IDOR protection)
  const siteRows = await db
    .select()
    .from(sites)
    .where(and(eq(sites.id, id), eq(sites.workspaceId, workspaceId)))
    .limit(1);

  if (siteRows.length === 0) {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  // Delete site — cascades to replay_sessions and js_errors
  await db.delete(sites).where(eq(sites.id, id));

  return NextResponse.json({ success: true });
}
