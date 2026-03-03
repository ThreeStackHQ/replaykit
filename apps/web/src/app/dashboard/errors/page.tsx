'use client'

import { Fragment, useState } from 'react'
import { CheckCircle, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ErrorGroup {
  id: string
  message: string
  count: number
  firstSeen: string
  lastSeen: string
  sessions: number
  status: 'open' | 'resolved'
  stack: string
}

const initialErrors: ErrorGroup[] = [
  {
    id: 'err_1',
    message: 'TypeError: Cannot read properties of undefined (reading "id")',
    count: 142,
    firstSeen: '3 days ago',
    lastSeen: '2 min ago',
    sessions: 89,
    status: 'open',
    stack: `TypeError: Cannot read properties of undefined (reading 'id')
    at ProjectForm.handleSubmit (main.js:142:18)
    at HTMLButtonElement.onclick (main.js:89:5)
    at EventTarget.dispatchEvent (<anonymous>)
    at HTMLButtonElement.<anonymous> (react-dom.production.min.js:120:14)`,
  },
  {
    id: 'err_2',
    message: 'SyntaxError: Unexpected token "<" in JSON at position 0',
    count: 67,
    firstSeen: '1 week ago',
    lastSeen: '15 min ago',
    sessions: 43,
    status: 'open',
    stack: `SyntaxError: Unexpected token '<', "<!DOCTYPE "... is not valid JSON
    at JSON.parse (<anonymous>)
    at fetchProjects (api.js:88:22)
    at async loadDashboard (dashboard.js:34:5)`,
  },
  {
    id: 'err_3',
    message: 'ReferenceError: analytics is not defined',
    count: 23,
    firstSeen: '2 weeks ago',
    lastSeen: '1 hour ago',
    sessions: 18,
    status: 'resolved',
    stack: `ReferenceError: analytics is not defined
    at trackEvent (tracking.js:12:3)
    at Button.onClick (components.js:234:9)`,
  },
  {
    id: 'err_4',
    message:
      'ChunkLoadError: Loading chunk 47 failed. (missing: https://app.example.com/static/js/47.chunk.js)',
    count: 11,
    firstSeen: '4 days ago',
    lastSeen: '3 hours ago',
    sessions: 9,
    status: 'open',
    stack: `ChunkLoadError: Loading chunk 47 failed.
    (missing: https://app.example.com/static/js/47.chunk.js)
    at Function.requireEnsure [as e] (main.js:1:12345)
    at LazyComponent (lazy-component.js:5:10)`,
  },
]

export default function ErrorsDashboardPage() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null)
  const [errors, setErrors] = useState<ErrorGroup[]>(initialErrors)
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'resolved'>(
    'all'
  )

  const filteredErrors = errors.filter(
    (e) => statusFilter === 'all' || e.status === statusFilter
  )

  const markResolved = (id: string) => {
    setErrors((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, status: 'resolved' as const } : e
      )
    )
  }

  const openCount = errors.filter((e) => e.status === 'open').length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Errors</h1>
        <p className="text-slate-400 text-sm mt-1">
          {openCount} open error{openCount !== 1 ? 's' : ''} across all sites
        </p>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3">
        <select className="bg-slate-700 text-slate-200 text-sm rounded-lg px-3 py-1.5 border border-slate-600 focus:outline-none focus:border-indigo-500">
          <option>All Sites</option>
          <option>app.example.com</option>
        </select>
        <select className="bg-slate-700 text-slate-200 text-sm rounded-lg px-3 py-1.5 border border-slate-600 focus:outline-none focus:border-indigo-500">
          <option>Last 7 days</option>
          <option>Last 30 days</option>
        </select>
        <div className="flex rounded-lg border border-slate-600 overflow-hidden">
          {(['all', 'open', 'resolved'] as const).map((s) => (
            <button
              key={s}
              className={cn(
                'px-3 py-1.5 text-xs capitalize transition-colors',
                statusFilter === s
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
              )}
              onClick={() => setStatusFilter(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Empty state */}
      {filteredErrors.length === 0 && (
        <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-16 text-center">
          <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white">
            No errors detected! 🎉
          </h3>
          <p className="text-slate-400 text-sm mt-1">
            Your app is running clean. Keep it up!
          </p>
        </div>
      )}

      {/* Error groups table */}
      {filteredErrors.length > 0 && (
        <div className="bg-[#1e293b] border border-slate-700 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left px-4 py-3 text-slate-400 font-medium">
                    Error
                  </th>
                  <th className="text-left px-4 py-3 text-slate-400 font-medium">
                    Count
                  </th>
                  <th className="text-left px-4 py-3 text-slate-400 font-medium">
                    First Seen
                  </th>
                  <th className="text-left px-4 py-3 text-slate-400 font-medium">
                    Last Seen
                  </th>
                  <th className="text-left px-4 py-3 text-slate-400 font-medium">
                    Sessions
                  </th>
                  <th className="text-left px-4 py-3 text-slate-400 font-medium">
                    Status
                  </th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {filteredErrors.map((error) => (
                  <Fragment key={error.id}>
                    <tr
                      className="hover:bg-slate-700/30 transition-colors cursor-pointer"
                      onClick={() =>
                        setExpandedRow(
                          expandedRow === error.id ? null : error.id
                        )
                      }
                    >
                      <td className="px-4 py-3 max-w-xs">
                        <p
                          className="text-slate-200 font-mono text-xs"
                          style={{ maxWidth: '320px' }}
                        >
                          {error.message.length > 80
                            ? error.message.slice(0, 80) + '…'
                            : error.message}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-red-500/20 text-red-400 border border-red-500/30 font-medium">
                          {error.count}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs">
                        {error.firstSeen}
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs">
                        {error.lastSeen}
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs">
                        {error.sessions}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center px-2 py-0.5 rounded-full text-xs border',
                            error.status === 'open'
                              ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                          )}
                        >
                          {error.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 justify-end">
                          {error.status === 'open' && (
                            <button
                              className="text-xs px-2 py-1 rounded border border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                              onClick={(e) => {
                                e.stopPropagation()
                                markResolved(error.id)
                              }}
                            >
                              ✓ Resolve
                            </button>
                          )}
                          {expandedRow === error.id ? (
                            <ChevronUp className="w-4 h-4 text-slate-500" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-500" />
                          )}
                        </div>
                      </td>
                    </tr>
                    {expandedRow === error.id && (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-4 py-4 bg-slate-900/50"
                        >
                          <div className="space-y-3">
                            <p className="text-xs text-slate-400 font-medium">
                              Stack Trace
                            </p>
                            <pre className="bg-slate-900 border border-slate-700 rounded-lg p-4 text-xs font-mono text-emerald-300 overflow-x-auto whitespace-pre">
                              {error.stack}
                            </pre>
                            <button className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg border border-indigo-500/50 text-indigo-400 hover:bg-indigo-500/10 transition-colors">
                              <ExternalLink className="w-3 h-3" />
                              Watch Sessions with this Error
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
