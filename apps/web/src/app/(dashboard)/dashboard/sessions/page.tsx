"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Play, Search, MousePointerClick, Bug } from "lucide-react";

interface ReplaySession {
  id: string;
  userAgent?: string | null;
  duration?: number | null;
  hasErrors: boolean;
  hasRageClicks: boolean;
  startedAt: string;
  pageCount: number;
  siteId: string;
}

function formatDuration(seconds: number | null | undefined) {
  if (!seconds) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function abbreviateBrowser(ua: string | null | undefined) {
  if (!ua) return "Unknown";
  if (ua.includes("Chrome")) return "Chrome";
  if (ua.includes("Firefox")) return "Firefox";
  if (ua.includes("Safari")) return "Safari";
  if (ua.includes("Edge")) return "Edge";
  if (ua.includes("Opera")) return "Opera";
  return ua.slice(0, 20);
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function SessionsPage() {
  const [sessions, setSessions] = useState<ReplaySession[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  useEffect(() => {
    fetch("/api/sessions")
      .then((r) => r.json())
      .then((d) => {
        setSessions(d.sessions ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = sessions.filter((s) => {
    const ua = (s.userAgent ?? "").toLowerCase();
    const matchSearch = !search || ua.includes(search.toLowerCase());
    const matchDate =
      !dateFilter || new Date(s.startedAt).toISOString().slice(0, 10) === dateFilter;
    return matchSearch && matchDate;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Sessions</h1>
        <p className="text-[#8b949e] text-sm mt-1">Watch how users interact with your app</p>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b949e]" />
          <input
            type="text"
            placeholder="Filter by browser…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 bg-[#1c2128] border border-[#30363d] rounded-lg text-sm text-white placeholder-[#8b949e] focus:outline-none focus:border-[#f97316] w-56"
          />
        </div>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-3 py-2 bg-[#1c2128] border border-[#30363d] rounded-lg text-sm text-white focus:outline-none focus:border-[#f97316]"
        />
        {(search || dateFilter) && (
          <button
            onClick={() => { setSearch(""); setDateFilter(""); }}
            className="px-3 py-2 text-xs text-[#8b949e] hover:text-white border border-[#30363d] rounded-lg"
          >
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-[#1c2128] border border-[#30363d] rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#30363d]">
              <th className="text-left px-5 py-3 text-xs text-[#8b949e] font-medium">Browser</th>
              <th className="text-left px-5 py-3 text-xs text-[#8b949e] font-medium">Duration</th>
              <th className="text-left px-5 py-3 text-xs text-[#8b949e] font-medium">Events</th>
              <th className="text-left px-5 py-3 text-xs text-[#8b949e] font-medium">Flags</th>
              <th className="text-left px-5 py-3 text-xs text-[#8b949e] font-medium">Date</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#30363d]">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="px-5 py-4">
                        <div className="h-3 bg-[#30363d] rounded animate-pulse w-20"></div>
                      </td>
                    ))}
                  </tr>
                ))
              : filtered.length === 0
              ? null
              : filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-[#0d1117]/50 transition-colors">
                    <td className="px-5 py-4 text-sm text-white">
                      {abbreviateBrowser(s.userAgent)}
                    </td>
                    <td className="px-5 py-4 text-sm text-[#8b949e]">
                      {formatDuration(s.duration)}
                    </td>
                    <td className="px-5 py-4 text-sm text-[#8b949e]">{s.pageCount}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        {s.hasErrors && (
                          <span className="flex items-center gap-1 px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full">
                            <Bug className="w-3 h-3" /> err
                          </span>
                        )}
                        {s.hasRageClicks && (
                          <span className="flex items-center gap-1 px-2 py-0.5 bg-[#f97316]/20 text-[#f97316] text-xs rounded-full">
                            <MousePointerClick className="w-3 h-3" /> rage
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-[#8b949e]">{timeAgo(s.startedAt)}</td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/dashboard/sessions/${s.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#f97316]/10 hover:bg-[#f97316]/20 text-[#f97316] text-xs font-medium rounded-lg transition-colors"
                      >
                        <Play className="w-3 h-3 fill-current" /> Watch
                      </Link>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>

        {/* Empty state */}
        {!loading && filtered.length === 0 && (
          <div className="px-5 py-16 text-center">
            <Play className="w-12 h-12 mx-auto mb-4 text-[#30363d]" />
            <h3 className="text-white font-medium mb-1">No sessions yet</h3>
            <p className="text-[#8b949e] text-sm mb-4">
              Add the tracker script to your site to start recording.
            </p>
            <div className="inline-block bg-[#0d1117] border border-[#30363d] rounded-lg p-3 text-left">
              <code className="text-xs text-[#7ee787]">
                {`<script src="https://cdn.replaykit.io/tracker.js" data-site="YOUR_SITE_ID"></script>`}
              </code>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
