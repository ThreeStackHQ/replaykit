"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Copy, Check } from "lucide-react";

interface Workspace {
  id: string;
  name: string;
  slug: string;
  apiKey?: string;
  plan: string;
  sessionsThisMonth: number;
}

export default function SettingsPage() {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [showKey, setShowKey] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/auth/workspace")
      .then((r) => r.json())
      .then((d) => {
        setWorkspace(d.workspace ?? null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const maskedKey = workspace?.apiKey
    ? `rk_live_${"•".repeat(16)}`
    : "—";

  const copyKey = () => {
    if (workspace?.apiKey) {
      navigator.clipboard.writeText(workspace.apiKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 max-w-2xl">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-[#1c2128] border border-[#30363d] rounded-xl p-5 space-y-3">
            <div className="h-4 bg-[#30363d] rounded animate-pulse w-1/3"></div>
            <div className="h-3 bg-[#30363d] rounded animate-pulse w-2/3"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-[#8b949e] text-sm mt-1">Manage your workspace settings</p>
      </div>

      {/* Workspace info */}
      <div className="bg-[#1c2128] border border-[#30363d] rounded-xl p-5 space-y-4">
        <h2 className="font-semibold text-white text-sm">Workspace</h2>

        <div>
          <label className="text-xs text-[#8b949e] block mb-1.5">Workspace Name</label>
          <input
            type="text"
            value={workspace?.name ?? ""}
            readOnly
            className="w-full px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-white focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs text-[#8b949e] block mb-1.5">Slug</label>
          <input
            type="text"
            value={workspace?.slug ?? ""}
            readOnly
            className="w-full px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-[#8b949e] focus:outline-none"
          />
          <p className="text-xs text-[#8b949e] mt-1">Slug is read-only and used in your API endpoint.</p>
        </div>
      </div>

      {/* API Key */}
      <div className="bg-[#1c2128] border border-[#30363d] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-white text-sm">API Key</h2>
          <span className="text-xs text-[#8b949e]">Keep this secret</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1 px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm font-mono text-white">
            {showKey && workspace?.apiKey ? workspace.apiKey : maskedKey}
          </div>
          <button
            onClick={() => setShowKey(!showKey)}
            className="p-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-[#8b949e] hover:text-white transition-colors"
            title={showKey ? "Hide" : "Reveal"}
          >
            {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          <button
            onClick={copyKey}
            className="p-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-[#8b949e] hover:text-white transition-colors"
            title="Copy"
          >
            {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        <p className="text-xs text-[#8b949e]">
          Use this key with the tracker script or REST API. Never expose it client-side.
        </p>
      </div>

      {/* Plan info */}
      <div className="bg-[#1c2128] border border-[#30363d] rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-white text-sm">Plan</h2>
          <Link
            href="/dashboard/billing"
            className="text-xs text-[#f97316] hover:underline"
          >
            Upgrade →
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <div>
            <p className="text-white font-medium capitalize">{workspace?.plan ?? "Free"}</p>
            <p className="text-xs text-[#8b949e] mt-0.5">
              {workspace?.sessionsThisMonth ?? 0} sessions used this month
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
