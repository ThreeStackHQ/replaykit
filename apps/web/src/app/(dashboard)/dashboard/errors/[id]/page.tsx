import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { ArrowLeft, Bug, Play, Monitor, Globe, Hash } from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getError(id: string) {
  const base = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  try {
    const res = await fetch(`${base}/api/errors/${id}`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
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

export default async function ErrorDetailPage({ params }: PageProps) {
  const session = await auth();
  if (!session?.user) redirect("/api/auth/signin");

  const { id } = await params;
  const data = await getError(id);

  if (!data?.error) notFound();

  const error = data.error as {
    id: string;
    message: string;
    url: string;
    lineNo: number;
    colNo: number;
    stack?: string | null;
    count: number;
    firstSeenAt: string;
    lastSeenAt: string;
    correlatedSessionId?: string | null;
  };

  const linkedSessionIds: string[] = data.linkedSessionIds ?? [];

  return (
    <div className="space-y-6">
      {/* Back */}
      <Link
        href="/dashboard/errors"
        className="inline-flex items-center gap-2 text-sm text-[#8b949e] hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Errors
      </Link>

      {/* Error message banner */}
      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <Bug className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <h1 className="text-white font-semibold">JavaScript Error</h1>
              <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full font-medium">
                ×{error.count} occurrences
              </span>
            </div>
            <p className="text-red-300 text-sm font-mono break-all">{error.message}</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Stack trace */}
        <div className="lg:col-span-2 bg-[#1c2128] border border-[#30363d] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#30363d]">
            <h2 className="font-semibold text-white text-sm">Stack Trace</h2>
          </div>
          <div className="p-5">
            {error.stack ? (
              <pre className="text-xs text-[#8b949e] font-mono whitespace-pre-wrap break-all leading-relaxed overflow-x-auto">
                {error.stack}
              </pre>
            ) : (
              <p className="text-sm text-[#8b949e]">No stack trace available.</p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Metadata */}
          <div className="bg-[#1c2128] border border-[#30363d] rounded-xl p-5">
            <h2 className="font-semibold text-white text-sm mb-4">Details</h2>
            <div className="space-y-3">
              {[
                { icon: Globe, label: "URL", value: error.url },
                { icon: Monitor, label: "Browser", value: abbreviateBrowser(undefined) },
                { icon: Monitor, label: "OS", value: abbreviateOS(undefined) },
                { icon: Hash, label: "Line:Col", value: `${error.lineNo}:${error.colNo}` },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label}>
                  <div className="flex items-center gap-1.5 text-xs text-[#8b949e] mb-1">
                    <Icon className="w-3 h-3" />
                    {label}
                  </div>
                  <p className="text-xs text-white font-medium break-all">{value}</p>
                </div>
              ))}

              <div>
                <div className="text-xs text-[#8b949e] mb-1">First seen</div>
                <p className="text-xs text-white">{new Date(error.firstSeenAt).toLocaleString()}</p>
              </div>
              <div>
                <div className="text-xs text-[#8b949e] mb-1">Last seen</div>
                <p className="text-xs text-white">{new Date(error.lastSeenAt).toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Correlated session */}
          {linkedSessionIds.length > 0 && (
            <div className="bg-[#1c2128] border border-[#30363d] rounded-xl p-5">
              <h2 className="font-semibold text-white text-sm mb-3">Session Recording</h2>
              <p className="text-xs text-[#8b949e] mb-4">
                This error was captured during a recorded session.
              </p>
              <Link
                href={`/dashboard/sessions/${linkedSessionIds[0]}`}
                className="flex items-center justify-center gap-2 w-full py-2.5 bg-[#f97316]/10 hover:bg-[#f97316]/20 border border-[#f97316]/30 text-[#f97316] text-sm font-medium rounded-lg transition-colors"
              >
                <Play className="w-4 h-4 fill-current" />
                Watch Session →
              </Link>
            </div>
          )}

          {!linkedSessionIds.length && (
            <div className="bg-[#1c2128] border border-[#30363d] rounded-xl p-5">
              <h2 className="font-semibold text-white text-sm mb-2">Session Recording</h2>
              <p className="text-xs text-[#8b949e]">
                No correlated session found for this error.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
