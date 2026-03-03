import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { workspaces } from "@replaykit/db";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.id, session.user.workspaceId))
    .limit(1);

  if (!rows.length) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
  }

  const ws = rows[0];

  return NextResponse.json({
    workspace: {
      id: ws.id,
      name: ws.name,
      slug: ws.slug,
      plan: ws.plan,
      sessionsThisMonth: ws.sessionsThisMonth,
    },
  });
}
