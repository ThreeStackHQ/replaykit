export type Plan = "free" | "starter" | "pro";

const TIER_LIMITS: Record<Plan, { sessions: number; retentionDays: number; sites: number }> = {
  free:    { sessions: 1_000,  retentionDays: 7,  sites: 1  },
  starter: { sessions: 10_000, retentionDays: 30, sites: 3  },
  pro:     { sessions: 100_000, retentionDays: 90, sites: Infinity },
};

export function getLimits(plan: string) {
  return TIER_LIMITS[(plan as Plan) ?? "free"] ?? TIER_LIMITS.free;
}
