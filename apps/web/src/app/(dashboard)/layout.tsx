import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth";
import Link from "next/link";
import { Play, Video, Bug, Globe, Settings, CreditCard } from "lucide-react";
import SidebarLink from "./SidebarLink";

const navItems = [
  { label: "Sessions", href: "/dashboard", icon: Video },
  { label: "Errors", href: "/dashboard/errors", icon: Bug },
  { label: "Sites", href: "/dashboard/sites", icon: Globe },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
  { label: "Billing", href: "/dashboard/billing", icon: CreditCard },
];

async function getWorkspace() {
  try {
    const res = await fetch(
      `${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/api/auth/workspace`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.workspace as {
      id: string;
      name: string;
      slug: string;
      plan: string;
      sessionsThisMonth: number;
    } | null;
  } catch {
    return null;
  }
}

function planBadge(plan: string) {
  if (plan === "pro")
    return (
      <span className="px-2 py-0.5 bg-[#f97316]/20 text-[#f97316] text-xs rounded-full font-medium uppercase">
        Pro
      </span>
    );
  if (plan === "starter")
    return (
      <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded-full font-medium uppercase">
        Starter
      </span>
    );
  return (
    <span className="px-2 py-0.5 bg-[#30363d] text-[#8b949e] text-xs rounded-full font-medium uppercase">
      Free
    </span>
  );
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/api/auth/signin");
  }

  const workspace = await getWorkspace();
  const plan = workspace?.plan ?? session.user.plan ?? "free";
  const workspaceName = workspace?.name ?? "My Workspace";
  const email = session.user.email ?? "";
  const initial = (session.user.name ?? email)?.[0]?.toUpperCase() ?? "U";

  return (
    <div className="flex min-h-screen bg-[#0d1117]">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 w-56 bg-[#161b22] border-r border-[#30363d] flex flex-col z-40">
        {/* Logo */}
        <div className="flex items-center gap-2 px-5 py-4 border-b border-[#30363d]">
          <div className="w-7 h-7 bg-[#f97316] rounded flex items-center justify-center flex-shrink-0">
            <Play className="w-3.5 h-3.5 text-white fill-white" />
          </div>
          <span className="font-bold text-white text-sm">ReplayKit</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 space-y-0.5 px-2">
          {navItems.map(({ label, href, icon: Icon }) => (
            <SidebarLink key={href} href={href} label={label} icon={Icon} />
          ))}
        </nav>

        {/* User */}
        <div className="border-t border-[#30363d] p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-7 h-7 rounded-full bg-[#f97316] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {initial}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-white font-medium truncate">{workspaceName}</p>
              <p className="text-xs text-[#8b949e] truncate">{email}</p>
            </div>
          </div>
          {planBadge(plan)}
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 ml-56 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-[#0d1117] border-b border-[#30363d] px-6 py-3 flex items-center justify-between">
          <div className="text-sm text-[#8b949e]">
            <span className="text-white font-medium">{workspaceName}</span>
          </div>
          <div className="flex items-center gap-3">
            {planBadge(plan)}
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <button
                type="submit"
                className="text-xs text-[#8b949e] hover:text-white transition-colors px-3 py-1.5 border border-[#30363d] rounded-lg"
              >
                Sign out
              </button>
            </form>
          </div>
        </header>

        <main className="flex-1 p-6 bg-[#0d1117]">{children}</main>
      </div>
    </div>
  );
}
