import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { workspaces } from "@replaykit/db";
import { eq } from "drizzle-orm";
import { getStripe, PLAN_PRICE_IDS } from "@/lib/stripe";
import { env } from "@/lib/env";

const bodySchema = z.object({
  plan: z.enum(["starter", "pro"]),
});

export async function POST(request: NextRequest): Promise<NextResponse> {
  const session = await auth();
  if (!session?.user?.workspaceId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { workspaceId } = session.user;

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

  const { plan } = parsed.data;

  const wsRows = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId))
    .limit(1);

  if (wsRows.length === 0) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
  }

  const workspace = wsRows[0];
  const stripe = getStripe();
  const priceId = PLAN_PRICE_IDS[plan];

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${env.NEXTAUTH_URL ?? "http://localhost:3000"}/dashboard/billing?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.NEXTAUTH_URL ?? "http://localhost:3000"}/dashboard/billing`,
    metadata: {
      workspaceId,
      plan,
    },
    ...(workspace.stripeCustomerId
      ? { customer: workspace.stripeCustomerId }
      : { customer_email: session.user.email ?? undefined }),
  });

  return NextResponse.json({ url: checkoutSession.url });
}
