import Link from 'next/link'

const kpiCards = [
  { label: 'Total Sessions', value: '1,247', change: '+12%', color: 'text-indigo-400' },
  { label: 'With Errors', value: '89', change: '+3%', color: 'text-amber-400' },
  { label: 'Rage Click Sessions', value: '34', change: '-5%', color: 'text-red-400' },
  { label: 'Avg Duration', value: '4m 23s', change: '+8%', color: 'text-emerald-400' },
]

const mockSessions = [
  {
    id: 'sess_abc123',
    user: 'user_x9k2',
    duration: '6m 12s',
    pages: 8,
    rageClicks: 3,
    errors: 2,
    country: '🇺🇸',
    time: '2 min ago',
  },
  {
    id: 'sess_def456',
    user: 'user_m4p7',
    duration: '1m 45s',
    pages: 3,
    rageClicks: 0,
    errors: 0,
    country: '🇬🇧',
    time: '8 min ago',
  },
  {
    id: 'sess_ghi789',
    user: 'user_q1r3',
    duration: '12m 30s',
    pages: 15,
    rageClicks: 5,
    errors: 4,
    country: '🇩🇪',
    time: '15 min ago',
  },
  {
    id: 'sess_jkl012',
    user: 'user_s8t6',
    duration: '3m 05s',
    pages: 4,
    rageClicks: 1,
    errors: 0,
    country: '🇫🇷',
    time: '22 min ago',
  },
  {
    id: 'sess_mno345',
    user: 'user_u2v9',
    duration: '8m 50s',
    pages: 10,
    rageClicks: 0,
    errors: 1,
    country: '🇨🇦',
    time: '31 min ago',
  },
]

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Sessions</h1>
        <p className="text-slate-400 text-sm mt-1">
          Monitor user sessions and replay bugs
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="bg-[#1e293b] border border-slate-700 rounded-xl p-4"
          >
            <p className="text-sm text-slate-400">{card.label}</p>
            <p className={`text-2xl font-bold mt-1 ${card.color}`}>
              {card.value}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {card.change} vs last period
            </p>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-slate-400">Filter:</span>
        <button className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs border border-amber-500/50 text-amber-400 hover:bg-amber-500/10 transition-colors">
          ❌ Has Errors
        </button>
        <button className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs border border-red-500/50 text-red-400 hover:bg-red-500/10 transition-colors">
          😤 Rage Clicks
        </button>
      </div>

      {/* Session Table */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left px-4 py-3 text-slate-400 font-medium">
                  User
                </th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">
                  Duration
                </th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">
                  Pages
                </th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">
                  Rage Clicks
                </th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">
                  Errors
                </th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">
                  Country
                </th>
                <th className="text-left px-4 py-3 text-slate-400 font-medium">
                  Time
                </th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {mockSessions.map((session) => (
                <tr
                  key={session.id}
                  className="hover:bg-slate-700/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white">
                        {session.user.charAt(5).toUpperCase()}
                      </div>
                      <span className="text-slate-300 font-mono text-xs">
                        {session.user}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {session.duration}
                  </td>
                  <td className="px-4 py-3 text-slate-300">{session.pages}</td>
                  <td className="px-4 py-3">
                    {session.rageClicks > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-red-500/20 text-red-400 border border-red-500/30">
                        😤 {session.rageClicks}
                      </span>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {session.errors > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-amber-500/20 text-amber-400 border border-amber-500/30">
                        ❌ {session.errors}
                      </span>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-lg">{session.country}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">
                    {session.time}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/dashboard/sessions/${session.id}`}
                      className="text-indigo-400 hover:text-indigo-300 text-xs font-medium"
                    >
                      Watch →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Empty state (hidden when sessions exist) */}
      <div className="hidden bg-[#1e293b] border border-slate-700 rounded-xl p-12 text-center">
        <p className="text-slate-400 text-sm mb-4">
          No sessions yet. Install the tracker script:
        </p>
        <pre className="bg-slate-900 rounded-lg p-4 text-xs font-mono text-emerald-400 text-left mx-auto max-w-lg overflow-x-auto">
          {'<script src="https://r.replaykit.io/r.js" data-key="YOUR_KEY"></script>'}
        </pre>
      </div>
    </div>
  )
}
