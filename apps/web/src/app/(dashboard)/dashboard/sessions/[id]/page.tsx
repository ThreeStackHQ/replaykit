import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import {
  ArrowLeft,
  Monitor,
  Globe,
  Clock,
  Activity,
  MapPin,
  Calendar,
  Bug,
  MousePointerClick,
  Scroll,
} from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getSession(id: string) {
  const base = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  try {
    const res = await fetch(`${base}/api/sessions/${id}`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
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
  return "Unknown";
}

function abbreviateOS(ua: string | null | undefined) {
  if (!ua) return "Unknown";
  if (ua.includes("Windows")) return "Windows";
  if (ua.includes("Mac")) return "macOS";
  if (ua.includes("Linux")) return "Linux";
  if (ua.includes("Android")) return "Android";
  if (ua.includes("iOS") || ua.includes("iPhone")) return "iOS";
  return "Unknown";
}

// Mock timeline events for demonstration
const mockTimeline = [
  { type: "click", time: 2, label: "Clicked nav link" },
  { type: "scroll", time: 8, label: "Scrolled down" },
  { type: "click", time: 15, label: "Clicked button" },
  { type: "error", time: 22, label: "JS Error" },
  { type: "scroll", time: 30, label: "Scrolled" },
  { type: "click", time: 45, label: "Rage click ×3" },
];

export default async function SessionDetailPage({ params }: PageProps) {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin");

  const { id } = await params;
  const data = await getSession(id);

  if (!data?.session) notFound();

  const s = data.session as {
    id: string;
    userAgent?: string | null;
    duration?: number | null;
    hasErrors: boolean;
    hasRageClicks: boolean;
    startedAt: string;
    pageCount: number;
    siteId: string;
  };
  const totalDuration = s.duration ?? 60;

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link
        href="/dashboard/sessions"
        className="inline-flex items-center gap-2 text-sm text-[#8b949e] hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Sessions
      </Link>

      {/* Session recorder UI */}
      <div className="bg-[#1c2128] border border-[#30363d] rounded-xl overflow-hidden">
        {/* Browser chrome */}
        <div className="bg-[#161b22] border-b border-[#30363d] px-4 py-3 flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#ff5f57]"></div>
            <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
            <div className="w-3 h-3 rounded-full bg-[#28ca41]"></div>
          </div>
          <div className="flex-1 bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-1.5 flex items-center gap-2">
            <Globe className="w-3 h-3 text-[#8b949e] flex-shrink-0" />
            <span className="text-xs text-[#8b949e]">https://your-app.com/dashboard</span>
          </div>
          <div className="text-xs text-[#8b949e] font-medium">
            Session Recording
          </div>
        </div>

        {/* Placeholder recording area */}
        <div className="bg-[#0d1117] h-64 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-[#f97316]/10 border border-[#f97316]/20 flex items-center justify-center mx-auto mb-4">
              <Activity className="w-8 h-8 text-[#f97316]" />
            </div>
            <p className="text-white font-medium">Session replay rrweb player</p>
            <p className="text-[#8b949e] text-sm mt-1">
              {s.pageCount} page{s.pageCount !== 1 ? "s" : ""} · {formatDuration(s.duration)} duration
            </p>
          </div>
        </div>

        {/* Timeline */}
        <div className="px-5 py-4 border-t border-[#30363d]">
          <p className="text-xs text-[#8b949e] mb-3 font-medium">TIMELINE</p>
          <div className="relative h-6">
            <div className="absolute inset-y-2.5 inset-x-0 bg-[#30363d] rounded-full h-1"></div>
            {mockTimeline.map((event, i) => {
              const pct = Math.min(99, (event.time / totalDuration) * 100);
              return (
                <div
                  key={i}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 group"
                  style={{ left: `${pct}%` }}
                  title={event.label}
                >
                  <div
                    className={`w-3 h-3 rounded-full cursor-pointer transition-transform hover:scale-125 ${
                      event.type === "error"
                        ? "bg-red-500"
                        : event.type === "click"
                        ? "bg-[#f97316]"
                        : "bg-[#8b949e]"
                    }`}
                  ></div>
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-[#161b22] border border-[#30363d] rounded text-xs text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    {event.label}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-4 mt-3 text-xs text-[#8b949e]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#f97316] inline-block"></span> Click
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block"></span> Error
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#8b949e] inline-block"></span> Scroll
            </span>
          </div>
        </div>
      </div>

      {/* Metadata + events grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Metadata */}
        <div className="bg-[#1c2128] border border-[#30363d] rounded-xl p-5">
          <h2 className="font-semibold text-white text-sm mb-4">Session Info</h2>
          <div className="space-y-3">
            {[
              { icon: Monitor, label: "Browser", value: abbreviateBrowser(s.userAgent) },
              { icon: Monitor, label: "OS", value: abbreviateOS(s.userAgent) },
              { icon: Clock, label: "Duration", value: formatDuration(s.duration) },
              { icon: Activity, label: "Pages", value: s.pageCount.toString() },
              { icon: MapPin, label: "Country", value: "Unknown" },
              {
                icon: Calendar,
                label: "Started",
                value: new Date(s.startedAt).toLocaleString(),
              },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs text-[#8b949e]">
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </span>
                <span className="text-xs text-white font-medium">{value}</span>
              </div>
            ))}
          </div>

          {/* Badges */}
          <div className="flex gap-2 mt-4 pt-4 border-t border-[#30363d]">
            {s.hasErrors && (
              <span className="flex items-center gap-1 px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded-full">
                <Bug className="w-3 h-3" /> Has Errors
              </span>
            )}
            {s.hasRageClicks && (
              <span className="flex items-center gap-1 px-2 py-1 bg-[#f97316]/20 text-[#f97316] text-xs rounded-full">
                <MousePointerClick className="w-3 h-3" /> Rage Clicks
              </span>
            )}
            {!s.hasErrors && !s.hasRageClicks && (
              <span className="text-xs text-[#8b949e]">Clean session</span>
            )}
          </div>
        </div>

        {/* Events list */}
        <div className="bg-[#1c2128] border border-[#30363d] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#30363d]">
            <h2 className="font-semibold text-white text-sm">Event Log</h2>
          </div>
          <div className="divide-y divide-[#30363d] max-h-72 overflow-y-auto">
            {mockTimeline.map((event, i) => (
              <div key={i} className="px-5 py-3 flex items-center gap-3">
                <div
                  className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    event.type === "error"
                      ? "bg-red-500"
                      : event.type === "click"
                      ? "bg-[#f97316]"
                      : "bg-[#8b949e]"
                  }`}
                ></div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    {event.type === "click" && <MousePointerClick className="w-3 h-3 text-[#f97316]" />}
                    {event.type === "error" && <Bug className="w-3 h-3 text-red-400" />}
                    {event.type === "scroll" && <Scroll className="w-3 h-3 text-[#8b949e]" />}
                    <span className="text-sm text-white">{event.label}</span>
                  </div>
                </div>
                <span className="text-xs text-[#8b949e] flex-shrink-0">{event.time}s</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
