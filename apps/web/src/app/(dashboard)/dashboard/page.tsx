import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Video, Bug, Globe, TrendingUp, Play, AlertCircle } from "lucide-react";

async function fetchWithAuth(path: string) {
  const base = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  try {
    const res = await fetch(`${base}${path}`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

function formatDuration(seconds: number | null | undefined) {
  if (!seconds) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function timeAgo(dateStr: string | Date | null | undefined) {
  if (!dateStr) return "—";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default async function DashboardOverviewPage() {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin");

  const [sessionsData, errorsData, sitesData, workspaceData] = await Promise.all([
    fetchWithAuth("/api/sessions?limit=5"),
    fetchWithAuth("/api/errors?limit=5"),
    fetchWithAuth("/api/sites"),
    fetchWithAuth("/api/auth/workspace"),
  ]);

  const sessions: any[] = sessionsData?.sessions ?? [];
  const errors: any[] = errorsData?.errors ?? [];
  const sites: any[] = sitesData?.sites ?? [];
  const workspace = workspaceData?.workspace;

  const activeSites = sites.length;
  const totalErrors = errors.reduce((acc: number, e: any) => acc + (e.count ?? 1), 0);
  const sessionsThisMonth = workspace?.sessionsThisMonth ?? sessions.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Overview</h1>
        <p className="text-[#8b949e] text-sm mt-1">Your ReplayKit dashboard</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Sessions This Month",
            value: sessionsThisMonth.toLocaleString(),
            icon: Video,
            color: "text-[#f97316]",
          },
          {
            label: "Active Sites",
            value: activeSites.toLocaleString(),
            icon: Globe,
            color: "text-blue-400",
          },
          {
            label: "Total Errors",
            value: totalErrors.toLocaleString(),
            icon: Bug,
            color: "text-red-400",
          },
          {
            label: "Avg Duration",
            value:
              sessions.length > 0
                ? formatDuration(
                    Math.round(
                      sessions.reduce((a: number, s: any) => a + (s.duration ?? 0), 0) /
                        sessions.length,
                    ),
                  )
                : "—",
            icon: TrendingUp,
            color: "text-green-400",
          },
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

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent sessions */}
        <div className="bg-[#1c2128] border border-[#30363d] rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#30363d]">
            <h2 className="font-semibold text-white text-sm">Recent Sessions</h2>
            <Link href="/dashboard/sessions" className="text-xs text-[#f97316] hover:underline">
              View all →
            </Link>
          </div>
          {sessions.length === 0 ? (
            <div className="px-5 py-10 text-center text-[#8b949e] text-sm">
              <Play className="w-8 h-8 mx-auto mb-2 opacity-30" />
              No sessions yet.
            </div>
          ) : (
            <div className="divide-y divide-[#30363d]">
              {sessions.slice(0, 5).map((s: any) => (
                <div key={s.id} className="px-5 py-3 flex items-center justify-between">
                  <div className="flex-1 min-w-0 mr-3">
                    <p className="text-sm text-white truncate">
                      {s.userAgent?.slice(0, 40) || "Unknown browser"}
                    </p>
                    <p className="text-xs text-[#8b949e]">
                      {formatDuration(s.duration)} · {timeAgo(s.startedAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {s.hasErrors && (
                      <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full">
                        err
                      </span>
                    )}
                    <Link
                      href={`/dashboard/sessions/${s.id}`}
                      className="px-2 py-1 bg-[#f97316]/10 hover:bg-[#f97316]/20 text-[#f97316] text-xs rounded transition-colors"
                    >
                      Watch
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent errors */}
        <div className="bg-[#1c2128] border border-[#30363d] rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#30363d]">
            <h2 className="font-semibold text-white text-sm">Recent Errors</h2>
            <Link href="/dashboard/errors" className="text-xs text-[#f97316] hover:underline">
              View all →
            </Link>
          </div>
          {errors.length === 0 ? (
            <div className="px-5 py-10 text-center text-[#8b949e] text-sm">
              <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-30" />
              No errors recorded.
            </div>
          ) : (
            <div className="divide-y divide-[#30363d]">
              {errors.slice(0, 5).map((e: any) => (
                <div key={e.id} className="px-5 py-3 flex items-center justify-between">
                  <div className="flex-1 min-w-0 mr-3">
                    <p className="text-sm text-white truncate">
                      {e.message?.slice(0, 50) || "Unknown error"}
                    </p>
                    <p className="text-xs text-[#8b949e]">
                      {e.url?.split("/").slice(0, 4).join("/") ?? "—"} · {timeAgo(e.lastSeenAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full">
                      ×{e.count ?? 1}
                    </span>
                    <Link
                      href={`/dashboard/errors/${e.id}`}
                      className="px-2 py-1 bg-[#1c2128] hover:bg-[#30363d] text-[#8b949e] text-xs rounded border border-[#30363d] transition-colors"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
