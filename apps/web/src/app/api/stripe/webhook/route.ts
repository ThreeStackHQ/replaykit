import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { getResend } from "@/lib/resend";
import { env } from "@/lib/env";
import { db } from "@/lib/db";
import { workspaces, users } from "@replaykit/db";
import { eq } from "drizzle-orm";
import Stripe from "stripe";

export const dynamic = "force-dynamic";

function planFromPriceId(priceId: string): string {
  if (priceId === env.STRIPE_PRICE_PRO) return "pro";
  if (priceId === env.STRIPE_PRICE_STARTER) return "starter";
  return "free";
}

export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature");
  if (!sig) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const rawBody = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(rawBody, sig, env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("[stripe/webhook] signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const cs = event.data.object as Stripe.Checkout.Session;
      const workspaceId = cs.metadata?.workspaceId;
      if (workspaceId && cs.subscription) {
        const sub = await getStripe().subscriptions.retrieve(cs.subscription as string);
        const priceId = sub.items.data[0]?.price.id ?? "";
        await (db as any).update(workspaces).set({
          plan: planFromPriceId(priceId),
          stripeCustomerId: cs.customer as string,
          stripeSubscriptionId: cs.subscription as string,
        }).where(eq(workspaces.id, workspaceId));
      }
      break;
    }
    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const priceId = sub.items.data[0]?.price.id ?? "";
      const rows = await (db as any).select().from(workspaces)
        .where(eq(workspaces.stripeSubscriptionId, sub.id)).limit(1);
      if (rows.length > 0) {
        await (db as any).update(workspaces).set({
          plan: planFromPriceId(priceId),
        }).where(eq(workspaces.id, (rows[0] as typeof workspaces.$inferSelect).id));
      }
      break;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      await (db as any).update(workspaces).set({ plan: "free", stripeSubscriptionId: null })
        .where(eq(workspaces.stripeSubscriptionId, sub.id));
      break;
    }
    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      const customerId = invoice.customer as string;
      const wsRows = await (db as any).select().from(workspaces)
        .where(eq(workspaces.stripeCustomerId, customerId)).limit(1);
      if (wsRows.length > 0) {
        const ws = wsRows[0] as typeof workspaces.$inferSelect;
        const userRows = await (db as any).select().from(users).where(eq(users.id, ws.userId)).limit(1);
        const userEmail = (userRows[0] as typeof users.$inferSelect | undefined)?.email;
        if (userEmail) {
          await getResend().emails.send({
            from: "ReplayKit <noreply@replaykit.io>",
            to: userEmail,
            subject: "Payment failed — action required",
            html: `<p>Hi,</p><p>Your latest payment for ReplayKit failed. Please update your billing details to avoid service interruption.</p><p><a href="${env.NEXTAUTH_URL ?? "https://app.replaykit.io"}/dashboard/billing">Update billing</a></p>`,
          });
        }
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
