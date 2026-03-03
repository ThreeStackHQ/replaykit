import Stripe from "stripe";
import { env } from "./env";
import { type Plan, TIER_LIMITS } from "./tier";

// Lazy singleton
let _stripe: Stripe | null = null;
export function getStripe(): Stripe {
  if (!_stripe) {
    _stripe = new Stripe(env.STRIPE_SECRET_KEY, {
      apiVersion: "2024-04-10",
    });
  }
  return _stripe;
}

export const PLAN_PRICE_IDS: Record<Exclude<Plan, "free">, string> = {
  starter: env.STRIPE_PRICE_STARTER,
  pro: env.STRIPE_PRICE_PRO,
};

export { TIER_LIMITS };
