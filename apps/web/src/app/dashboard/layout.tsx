'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Monitor, Globe, AlertTriangle, Settings, Menu, X, Play } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Sessions', icon: Play },
  { href: '/dashboard/sites', label: 'Sites', icon: Globe },
  { href: '/dashboard/errors', label: 'Errors', icon: AlertTriangle },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
]

function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname()

  return (
    <div className="flex flex-col h-full bg-[#1e293b] w-64 min-h-screen">
      <div className="flex items-center gap-2 px-6 py-5 border-b border-slate-700">
        <Monitor className="w-6 h-6 text-indigo-400" />
        <span className="text-lg font-bold text-white">ReplayKit</span>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active =
            href === '/dashboard'
              ? pathname === href
              : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                active
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:bg-slate-700 hover:text-white'
              )}
              onClick={onClose}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          )
        })}
      </nav>
      <div className="px-3 py-4 border-t border-slate-700">
        <p className="text-xs text-slate-500 px-3">ReplayKit v0.1</p>
      </div>
    </div>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeDateRange, setActiveDateRange] = useState('Last 7d')

  return (
    <div className="min-h-screen bg-[#0f172a] flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 h-full">
            <Sidebar onClose={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top header */}
        <header className="bg-[#1e293b] border-b border-slate-700 px-4 py-3 flex items-center gap-4 flex-shrink-0">
          <button
            className="lg:hidden text-slate-400 hover:text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
          <div className="flex items-center gap-2 flex-1">
            <select className="bg-slate-700 text-slate-200 text-sm rounded-lg px-3 py-1.5 border border-slate-600 focus:outline-none focus:border-indigo-500">
              <option>All Sites</option>
              <option>app.example.com</option>
              <option>dashboard.example.com</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            {['Last 7d', 'Last 30d', 'Custom'].map((label) => (
              <button
                key={label}
                onClick={() => setActiveDateRange(label)}
                className={cn(
                  'text-xs px-3 py-1.5 rounded-full border transition-colors',
                  activeDateRange === label
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'border-slate-600 text-slate-400 hover:border-indigo-500 hover:text-white'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}
