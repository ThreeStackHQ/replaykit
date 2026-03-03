export type Plan = "free" | "starter" | "pro";

export const TIER_LIMITS: Record<
  Plan,
  { sessions: number; retention: number; sites: number }
> = {
  free:    { sessions: 500,      retention: 7,  sites: 3 },
  starter: { sessions: 5_000,    retention: 30, sites: 10 },
  pro:     { sessions: Infinity, retention: 90, sites: Infinity },
};

export function getLimits(plan: string) {
  const p = (["free", "starter", "pro"].includes(plan) ? plan : "free") as Plan;
  return TIER_LIMITS[p];
}

/** Returns expiresAt Date based on plan retention */
export function getExpiresAt(plan: string): Date {
  const { retention } = getLimits(plan);
  const d = new Date();
  d.setDate(d.getDate() + retention);
  return d;
}
