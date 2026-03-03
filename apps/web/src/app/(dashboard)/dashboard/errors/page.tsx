"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shield, Bug, AlertCircle, CheckCircle, Clock } from "lucide-react";

interface JsError {
  id: string;
  message: string;
  url: string;
  lineNo: number;
  colNo?: number;
  count: number;
  firstSeenAt: string;
  lastSeenAt: string;
  sessionCount?: number;
}

function timeAgo(dateStr: string | null | undefined) {
  if (!dateStr) return "—";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function isToday(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
}

export default function ErrorsPage() {
  const [errors, setErrors] = useState<JsError[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/errors")
      .then((r) => r.json())
      .then((d) => {
        setErrors(d.errors ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const total = errors.reduce((a, e) => a + (e.count ?? 1), 0);
  const newToday = errors.filter((e) => isToday(e.lastSeenAt)).length;
  const critical = errors.filter((e) => e.count >= 10).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">JS Errors</h1>
        <p className="text-[#8b949e] text-sm mt-1">Track and debug JavaScript errors in your app</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Errors", value: total.toLocaleString(), icon: Bug, color: "text-red-400" },
          { label: "New Today", value: newToday.toLocaleString(), icon: Clock, color: "text-[#f97316]" },
          { label: "Critical (≥10×)", value: critical.toLocaleString(), icon: AlertCircle, color: "text-yellow-400" },
          { label: "Unique Errors", value: errors.length.toLocaleString(), icon: CheckCircle, color: "text-green-400" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-[#1c2128] border border-[#30363d] rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-[#8b949e] font-medium">{label}</span>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div className="text-2xl font-bold text-white">{value}</div>
          </div>
        ))}
      </div>

      {/* Errors table */}
      <div className="bg-[#1c2128] border border-[#30363d] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#30363d]">
          <h2 className="font-semibold text-white text-sm">All Errors</h2>
        </div>

        {loading ? (
          <table className="w-full">
            <tbody className="divide-y divide-[#30363d]">
              {Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 5 }).map((_, j) => (
                    <td key={j} className="px-5 py-4">
                      <div className="h-3 bg-[#30363d] rounded animate-pulse" style={{ width: `${40 + j * 15}px` }}></div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : errors.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Shield className="w-12 h-12 mx-auto mb-4 text-[#30363d]" />
            <h3 className="text-white font-medium mb-1">No errors recorded</h3>
            <p className="text-[#8b949e] text-sm">
              ReplayKit automatically captures JS errors from your tracker script.
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#30363d] bg-[#161b22]">
                <th className="text-left px-5 py-3 text-xs text-[#8b949e] font-medium">Message</th>
                <th className="text-left px-5 py-3 text-xs text-[#8b949e] font-medium hidden md:table-cell">URL</th>
                <th className="text-left px-5 py-3 text-xs text-[#8b949e] font-medium hidden lg:table-cell">Line:Col</th>
                <th className="text-left px-5 py-3 text-xs text-[#8b949e] font-medium">Count</th>
                <th className="text-left px-5 py-3 text-xs text-[#8b949e] font-medium hidden md:table-cell">Last Seen</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#30363d]">
              {errors.map((e) => (
                <tr
                  key={e.id}
                  onClick={() => window.location.href = `/dashboard/errors/${e.id}`}
                  className="hover:bg-[#0d1117]/50 cursor-pointer transition-colors"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <Bug className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
                      <span className="text-sm text-white font-medium truncate max-w-xs">
                        {e.message?.slice(0, 60) ?? "Unknown"}
                        {(e.message?.length ?? 0) > 60 ? "…" : ""}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-[#8b949e] hidden md:table-cell">
                    <span className="truncate max-w-[160px] block">
                      {e.url?.replace(/^https?:\/\/[^/]+/, "").slice(0, 30) ?? "—"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-[#8b949e] hidden lg:table-cell font-mono">
                    {e.lineNo}:{e.colNo ?? 0}
                  </td>
                  <td className="px-5 py-4">
                    <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-xs font-medium rounded-full">
                      ×{e.count}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-[#8b949e] hidden md:table-cell">
                    {timeAgo(e.lastSeenAt)}
                  </td>
                  <td className="px-5 py-4 text-right" onClick={(ev) => ev.stopPropagation()}>
                    <Link
                      href={`/dashboard/errors/${e.id}`}
                      className="px-3 py-1.5 bg-[#1c2128] hover:bg-[#30363d] text-[#8b949e] hover:text-white text-xs rounded-lg border border-[#30363d] transition-colors"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
