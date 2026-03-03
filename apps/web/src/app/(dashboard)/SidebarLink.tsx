"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";

interface Props {
  href: string;
  label: string;
  icon: LucideIcon;
}

export default function SidebarLink({ href, label, icon: Icon }: Props) {
  const pathname = usePathname();
  // Active: exact match for /dashboard, or starts with href for sub-pages
  const isActive =
    href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors relative ${
        isActive
          ? "text-[#f97316] bg-[#f97316]/10 font-medium"
          : "text-[#8b949e] hover:text-white hover:bg-[#1c2128]"
      }`}
    >
      {isActive && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-[#f97316] rounded-r" />
      )}
      <Icon className="w-4 h-4 flex-shrink-0" />
      {label}
    </Link>
  );
}
