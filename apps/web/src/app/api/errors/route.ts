import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { jsErrors, replaySessions } from "@replaykit/db";
import { eq, and, desc, gte, lte, count } from "drizzle-orm";

const querySchema = z.object({
  siteId: z.string().uuid().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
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

  const { siteId, startDate, endDate } = parsed.data;

  const conditions = [eq(jsErrors.workspaceId, workspaceId)];
  if (siteId) conditions.push(eq(jsErrors.siteId, siteId));
  if (startDate) conditions.push(gte(jsErrors.firstSeenAt, new Date(startDate)));
  if (endDate) conditions.push(lte(jsErrors.firstSeenAt, new Date(endDate)));

  const errors = await db
    .select()
    .from(jsErrors)
    .where(and(...conditions))
    .orderBy(desc(jsErrors.count))
    .limit(100);

  // Attach session count per error (via correlatedSessionId)
  const result = await Promise.all(
    errors.map(async (err) => {
      const sessionCount = err.correlatedSessionId ? 1 : 0;
      return {
        id: err.id,
        message: err.message,
        url: err.url,
        lineNo: err.lineNo,
        count: err.count,
        firstSeenAt: err.firstSeenAt,
        lastSeenAt: err.lastSeenAt,
        sessionCount,
      };
    }),
  );

  return NextResponse.json({ errors: result });
}
