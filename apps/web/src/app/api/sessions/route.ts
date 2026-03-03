import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { replaySessions } from "@replaykit/db";
import { eq, and, desc, gte, lte } from "drizzle-orm";

const querySchema = z.object({
  siteId: z.string().uuid().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  hasErrors: z.enum(["true", "false"]).optional(),
  hasRageClicks: z.enum(["true", "false"]).optional(),
  minDuration: z.coerce.number().int().min(0).optional(),
  cursor: z.coerce.number().int().min(0).default(0),
});

export async function GET(request: NextRequest): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { workspaceId } = session.user;
  const sp = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = querySchema.safeParse(sp);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query params", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { siteId, startDate, endDate, hasErrors, hasRageClicks, minDuration, cursor } =
    parsed.data;

  const conditions = [eq(replaySessions.workspaceId, workspaceId)];

  if (siteId) conditions.push(eq(replaySessions.siteId, siteId));
  if (startDate) conditions.push(gte(replaySessions.startedAt, new Date(startDate)));
  if (endDate) conditions.push(lte(replaySessions.startedAt, new Date(endDate)));
  if (hasErrors === "true") conditions.push(eq(replaySessions.hasErrors, true));
  if (hasErrors === "false") conditions.push(eq(replaySessions.hasErrors, false));
  if (hasRageClicks === "true") conditions.push(eq(replaySessions.hasRageClicks, true));
  if (hasRageClicks === "false") conditions.push(eq(replaySessions.hasRageClicks, false));

  let rows = await db
    .select()
    .from(replaySessions)
    .where(and(...conditions))
    .orderBy(desc(replaySessions.startedAt))
    .limit(51) // fetch 51 to detect next page
    .offset(cursor);

  let filtered = rows;
  if (minDuration !== undefined) {
    filtered = rows.filter((r) => (r.duration ?? 0) >= minDuration);
  }

  const hasMore = filtered.length > 50;
  const data = filtered.slice(0, 50);

  return NextResponse.json({
    sessions: data,
    cursor: hasMore ? cursor + 50 : null,
  });
}
