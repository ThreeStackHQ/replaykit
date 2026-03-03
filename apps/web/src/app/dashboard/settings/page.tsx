'use client'

import { useState } from 'react'
import { Copy, RefreshCw, Trash2, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Site {
  id: string
  name: string
  sessions: number
}

const initialSites: Site[] = [
  { id: 'site_1', name: 'app.example.com', sessions: 1247 },
  { id: 'site_2', name: 'dashboard.example.com', sessions: 342 },
]

export default function SettingsPage() {
  // Demo key — replace with real value from API
  const [apiKey] = useState('rk_demo_' + 'a8b2c4d6e8f0a2b4c6d8e0f2')
  const [copied, setCopied] = useState(false)
  const [sites, setSites] = useState<Site[]>(initialSites)
  const [newSite, setNewSite] = useState('')
  const [plan] = useState('starter')

  const copyKey = () => {
    navigator.clipboard.writeText(apiKey).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const maskedKey =
    'rk_demo_' + '*'.repeat(16) + apiKey.slice(-4)

  const addSite = () => {
    if (!newSite.trim()) return
    setSites((prev) => [
      ...prev,
      { id: 'site_' + Date.now(), name: newSite.trim(), sessions: 0 },
    ])
    setNewSite('')
  }

  const deleteSite = (id: string) => {
    setSites((prev) => prev.filter((s) => s.id !== id))
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 text-sm mt-1">
          Manage your workspace settings
        </p>
      </div>

      {/* API Key */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-6">
        <h2 className="text-base font-semibold text-white mb-1">API Key</h2>
        <p className="text-xs text-slate-500 mb-4">
          Use this key in the tracker script. Keep it secret.
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          <code className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono text-emerald-400 truncate min-w-0">
            {maskedKey}
          </code>
          <button
            onClick={copyKey}
            className={cn(
              'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors flex-shrink-0',
              copied
                ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
                : 'border-slate-600 text-slate-300 hover:border-slate-500'
            )}
          >
            <Copy className="w-3 h-3" />
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-red-500/50 text-red-400 hover:bg-red-500/10 transition-colors flex-shrink-0">
            <RefreshCw className="w-3 h-3" />
            Regenerate
          </button>
        </div>
      </div>

      {/* Sites */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-6">
        <h2 className="text-base font-semibold text-white mb-1">Sites</h2>
        <p className="text-xs text-slate-500 mb-4">
          Manage the sites you are tracking.
        </p>

        <div className="space-y-2 mb-4">
          {sites.map((site) => (
            <div
              key={site.id}
              className="flex items-center justify-between bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2.5"
            >
              <div>
                <p className="text-sm text-slate-200 font-medium">{site.name}</p>
                <p className="text-xs text-slate-500">
                  {site.sessions.toLocaleString()} sessions
                </p>
              </div>
              <button
                onClick={() => deleteSite(site.id)}
                className="text-slate-500 hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {sites.length === 0 && (
            <p className="text-sm text-slate-500 text-center py-4">
              No sites yet. Add one below.
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="yourdomain.com"
            value={newSite}
            onChange={(e) => setNewSite(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addSite()}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={addSite}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors flex-shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Site
          </button>
        </div>
      </div>

      {/* Billing */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-6">
        <h2 className="text-base font-semibold text-white mb-1">Billing</h2>
        <p className="text-xs text-slate-500 mb-4">
          Manage your subscription and billing details.
        </p>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-sm text-slate-300">Current plan</p>
            <span
              className={cn(
                'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1',
                plan === 'pro'
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                  : plan === 'starter'
                  ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                  : 'bg-slate-500/20 text-slate-400 border border-slate-500/30'
              )}
            >
              {plan.charAt(0).toUpperCase() + plan.slice(1)}
            </span>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-slate-600 text-slate-300 hover:border-slate-500 transition-colors">
            Manage Billing →
          </button>
        </div>
      </div>
    </div>
  )
}
