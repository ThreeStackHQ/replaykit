import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { env } from "@/lib/env";
import { db } from "@/lib/db";
import { workspaces, subscriptions } from "@replaykit/db";
import { eq } from "drizzle-orm";
import type Stripe from "stripe";

export const dynamic = "force-dynamic";

function planFromPriceId(priceId: string): string {
  if (priceId === env.STRIPE_PRICE_PRO) return "pro";
  if (priceId === env.STRIPE_PRICE_STARTER) return "starter";
  return "free";
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const rawBody = await request.text();
  const sig = request.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(rawBody, sig, env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("[stripe/webhook] signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const cs = event.data.object as Stripe.Checkout.Session;
        const workspaceId = cs.metadata?.workspaceId;
        const plan = cs.metadata?.plan ?? "free";

        if (!workspaceId) break;

        await db
          .update(workspaces)
          .set({
            plan,
            stripeCustomerId: cs.customer as string | null,
            stripeSubscriptionId: cs.subscription as string | null,
          })
          .where(eq(workspaces.id, workspaceId));

        if (cs.subscription) {
          const sub = await getStripe().subscriptions.retrieve(cs.subscription as string);
          await db
            .insert(subscriptions)
            .values({
              workspaceId,
              stripeCustomerId: cs.customer as string,
              stripeSubscriptionId: sub.id,
              plan,
              status: sub.status,
              currentPeriodEnd: new Date(sub.current_period_end * 1000),
            })
            .onConflictDoNothing();
        }
        break;
      }

      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const priceId = sub.items.data[0]?.price.id ?? "";
        const plan = planFromPriceId(priceId);

        await db
          .update(workspaces)
          .set({ plan })
          .where(eq(workspaces.stripeSubscriptionId, sub.id));

        await db
          .update(subscriptions)
          .set({
            plan,
            status: sub.status,
            currentPeriodEnd: new Date(sub.current_period_end * 1000),
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.stripeSubscriptionId, sub.id));
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;

        await db
          .update(workspaces)
          .set({ plan: "free", stripeSubscriptionId: null })
          .where(eq(workspaces.stripeSubscriptionId, sub.id));

        await db
          .update(subscriptions)
          .set({ plan: "free", status: "canceled", updatedAt: new Date() })
          .where(eq(subscriptions.stripeSubscriptionId, sub.id));
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        console.error("[stripe/webhook] payment_failed for customer:", invoice.customer);
        break;
      }

      default:
        break;
    }
  } catch (err) {
    console.error("[stripe/webhook] handler error:", err);
    return NextResponse.json({ error: "Handler error" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
