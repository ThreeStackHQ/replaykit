"use client";

import { useEffect, useState } from "react";
import { Check, Zap } from "lucide-react";

interface Workspace {
  id: string;
  name: string;
  plan: string;
  sessionsThisMonth: number;
}

const PLANS = [
  {
    key: "free",
    name: "Free",
    price: "$0",
    period: "/mo",
    sessions: "1,000",
    limit: 1000,
    sites: "1 site",
    retention: "7-day retention",
    features: ["1 site", "1,000 sessions/mo", "7-day retention", "JS error tracking"],
  },
  {
    key: "starter",
    name: "Starter",
    price: "$9",
    period: "/mo",
    sessions: "10,000",
    limit: 10000,
    sites: "5 sites",
    retention: "30-day retention",
    features: ["5 sites", "10,000 sessions/mo", "30-day retention", "JS error tracking", "Email support"],
    highlight: true,
  },
  {
    key: "pro",
    name: "Pro",
    price: "$29",
    period: "/mo",
    sessions: "100,000",
    limit: 100000,
    sites: "Unlimited",
    retention: "90-day retention",
    features: ["Unlimited sites", "100K sessions/mo", "90-day retention", "JS error tracking", "SSO / SAML", "Priority support"],
  },
];

export default function BillingPage() {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/workspace")
      .then((r) => r.json())
      .then((d) => {
        setWorkspace(d.workspace ?? null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleUpgrade = async (plan: string) => {
    if (plan === "free") return;
    setUpgrading(plan);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const d = await res.json();
      if (d.url) window.location.href = d.url;
    } catch (err) {
      console.error(err);
    } finally {
      setUpgrading(null);
    }
  };

  const currentPlan = workspace?.plan ?? "free";
  const currentSessions = workspace?.sessionsThisMonth ?? 0;
  const currentLimit = PLANS.find((p) => p.key === currentPlan)?.limit ?? 1000;
  const usagePct = Math.min(100, (currentSessions / currentLimit) * 100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Billing</h1>
        <p className="text-[#8b949e] text-sm mt-1">Manage your subscription and usage</p>
      </div>

      {/* Current plan */}
      <div className="bg-[#1c2128] border border-[#30363d] rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-white text-sm">Current Plan</h2>
          <span className={`px-2 py-0.5 text-xs font-medium rounded-full capitalize ${
            currentPlan === "pro"
              ? "bg-[#f97316]/20 text-[#f97316]"
              : currentPlan === "starter"
              ? "bg-blue-500/20 text-blue-400"
              : "bg-[#30363d] text-[#8b949e]"
          }`}>
            {currentPlan}
          </span>
        </div>

        {/* Usage meter */}
        <div>
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-[#8b949e]">Sessions this month</span>
            <span className="text-white font-medium">
              {loading ? "—" : `${currentSessions.toLocaleString()} / ${currentLimit.toLocaleString()}`}
            </span>
          </div>
          <div className="h-2 bg-[#30363d] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${usagePct > 80 ? "bg-red-500" : "bg-[#f97316]"}`}
              style={{ width: `${usagePct}%` }}
            ></div>
          </div>
          {usagePct > 80 && (
            <p className="text-xs text-red-400 mt-2">
              You&apos;re nearing your session limit. Consider upgrading.
            </p>
          )}
        </div>
      </div>

      {/* Plans */}
      <div className="grid md:grid-cols-3 gap-4">
        {PLANS.map((plan) => {
          const isCurrent = currentPlan === plan.key;
          return (
            <div
              key={plan.key}
              className={`bg-[#1c2128] border rounded-xl p-6 relative ${
                plan.highlight ? "border-[#f97316]" : "border-[#30363d]"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1 px-3 py-0.5 bg-[#f97316] text-white text-xs font-medium rounded-full">
                  <Zap className="w-3 h-3" /> Most Popular
                </div>
              )}

              <div className="mb-5">
                <h3 className="font-semibold text-white mb-1">{plan.name}</h3>
                <div className="text-3xl font-bold text-white">
                  {plan.price}
                  <span className="text-base font-normal text-[#8b949e]">{plan.period}</span>
                </div>
              </div>

              <ul className="space-y-2.5 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-[#8b949e]">
                    <Check className="w-4 h-4 text-[#f97316] flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              {isCurrent ? (
                <div className="w-full py-2.5 text-center text-sm text-[#8b949e] border border-[#30363d] rounded-lg">
                  Current plan
                </div>
              ) : plan.key === "free" ? (
                <div className="w-full py-2.5 text-center text-sm text-[#8b949e] border border-[#30363d] rounded-lg">
                  Free forever
                </div>
              ) : (
                <button
                  onClick={() => handleUpgrade(plan.key)}
                  disabled={!!upgrading}
                  className={`w-full py-2.5 text-sm font-medium rounded-lg transition-colors ${
                    plan.highlight
                      ? "bg-[#f97316] hover:bg-[#ea580c] text-white"
                      : "border border-[#30363d] hover:border-[#f97316] text-white"
                  } disabled:opacity-50`}
                >
                  {upgrading === plan.key ? "Redirecting…" : `Upgrade to ${plan.name}`}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
