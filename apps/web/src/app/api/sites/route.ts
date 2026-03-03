import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { sites, replaySessions, jsErrors } from "@replaykit/db";
import { eq, count, sql } from "drizzle-orm";
import { getLimits } from "@/lib/tier";

const createSchema = z.object({
  name: z.string().min(1).max(100),
  domain: z.string().min(1).max(253),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.workspaceId || !session.user.plan) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { workspaceId, plan } = session.user;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const limits = getLimits(plan);
  const existing = await db
    .select({ c: count() })
    .from(sites)
    .where(eq(sites.workspaceId, workspaceId));

  const siteCount = Number(existing[0]?.c ?? 0);
  if (limits.sites !== Infinity && siteCount >= limits.sites) {
    return NextResponse.json(
      { error: `Plan limit reached: ${plan} plan allows ${limits.sites} site(s)` },
      { status: 403 },
    );
  }

  const [site] = await db
    .insert(sites)
    .values({
      workspaceId,
      name: parsed.data.name,
      domain: parsed.data.domain,
    })
    .returning();

  return NextResponse.json({ site }, { status: 201 });
}

export async function GET(_request: NextRequest): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { workspaceId } = session.user;

  // Get sites with session + error counts
  const rows = await db
    .select({
      id: sites.id,
      name: sites.name,
      domain: sites.domain,
      createdAt: sites.createdAt,
      sessionCount: sql<number>`(SELECT COUNT(*) FROM replay_sessions WHERE site_id = ${sites.id})`,
      errorCount: sql<number>`(SELECT COUNT(*) FROM js_errors WHERE site_id = ${sites.id})`,
    })
    .from(sites)
    .where(eq(sites.workspaceId, workspaceId));

  return NextResponse.json({ sites: rows });
}
