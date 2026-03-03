'use client'

import { useState } from 'react'
import { Play, Pause, FastForward, AlertCircle, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type EventType = 'click' | 'navigation' | 'error' | 'rage-click'

interface ReplayEvent {
  id: string
  type: EventType
  label: string
  timestamp: string
  detail?: string
}

const mockEvents: ReplayEvent[] = [
  {
    id: 'e1',
    type: 'navigation',
    label: 'Navigated to /dashboard',
    timestamp: '0:00',
    detail: '/dashboard',
  },
  {
    id: 'e2',
    type: 'click',
    label: 'Clicked "New Project"',
    timestamp: '0:12',
  },
  {
    id: 'e3',
    type: 'click',
    label: 'Clicked input field',
    timestamp: '0:18',
  },
  {
    id: 'e4',
    type: 'error',
    label: 'TypeError: Cannot read properties of undefined',
    timestamp: '0:31',
    detail:
      'TypeError: Cannot read properties of undefined (reading "id")\n  at ProjectForm.handleSubmit (main.js:142)\n  at HTMLElement.onclick',
  },
  {
    id: 'e5',
    type: 'rage-click',
    label: 'Rage click on Submit button',
    timestamp: '0:35',
  },
  {
    id: 'e6',
    type: 'click',
    label: 'Clicked Retry',
    timestamp: '0:52',
  },
  {
    id: 'e7',
    type: 'navigation',
    label: 'Navigated to /dashboard/projects',
    timestamp: '1:04',
    detail: '/dashboard/projects',
  },
  {
    id: 'e8',
    type: 'error',
    label: 'SyntaxError: Unexpected token',
    timestamp: '1:22',
    detail:
      'SyntaxError: Unexpected token "<"\n  at JSON.parse (<anonymous>)\n  at fetchProjects (api.js:88)',
  },
  {
    id: 'e9',
    type: 'click',
    label: 'Clicked on Project card',
    timestamp: '1:45',
  },
  {
    id: 'e10',
    type: 'navigation',
    label: 'Navigated to /dashboard/projects/123',
    timestamp: '1:46',
    detail: '/dashboard/projects/123',
  },
]

const eventIcons: Record<EventType, string> = {
  click: '🖱️',
  navigation: '📄',
  error: '❌',
  'rage-click': '😤',
}

const eventColors: Record<EventType, string> = {
  click: 'text-slate-300',
  navigation: 'text-blue-400',
  error: 'text-red-400',
  'rage-click': 'text-orange-400',
}

export default function SessionReplayPage({
  params,
}: {
  params: { id: string }
}) {
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [progress, setProgress] = useState(35)
  const [selectedEvent, setSelectedEvent] = useState<string | null>('e4')
  const [jumpTarget, setJumpTarget] = useState<string | null>(null)

  const handleEventClick = (event: ReplayEvent) => {
    setSelectedEvent(event.id)
    if (event.type === 'error') {
      setJumpTarget(event.id)
    } else {
      setJumpTarget(null)
    }
  }

  const errorEvents = mockEvents.filter((e) => e.type === 'error')

  const totalSeconds = 372
  const currentSeconds = Math.floor((progress / 100) * totalSeconds)
  const currentMin = Math.floor(currentSeconds / 60)
  const currentSec = currentSeconds % 60

  return (
    <div className="space-y-4">
      {/* Session metadata header */}
      <div className="bg-[#1e293b] border border-slate-700 rounded-xl px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2">
        <div>
          <p className="text-xs text-slate-500">URL</p>
          <p className="text-sm text-indigo-400 font-mono">
            app.example.com/dashboard
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Duration</p>
          <p className="text-sm text-slate-200">6m 12s</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Browser</p>
          <p className="text-sm text-slate-200">🌐 Chrome 122</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">OS</p>
          <p className="text-sm text-slate-200">🖥️ macOS 14</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Country</p>
          <p className="text-sm text-slate-200">🇺🇸 United States</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Recorded</p>
          <p className="text-sm text-slate-200">Today 09:34 UTC</p>
        </div>
        <div className="ml-auto">
          <span className="text-xs text-slate-500 font-mono">
            Session: {params.id}
          </span>
        </div>
      </div>

      {/* Two-panel layout */}
      <div className="flex gap-4 h-[600px]">
        {/* Left panel: Events timeline (40%) */}
        <div className="w-2/5 bg-[#1e293b] border border-slate-700 rounded-xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700 flex-shrink-0">
            <h3 className="text-sm font-semibold text-white">
              Events Timeline
            </h3>
            <p className="text-xs text-slate-500">
              {mockEvents.length} events recorded
            </p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {mockEvents.map((event) => (
              <button
                key={event.id}
                className={cn(
                  'w-full flex items-start gap-3 px-4 py-3 text-left border-b border-slate-700/50 hover:bg-slate-700/40 transition-colors',
                  selectedEvent === event.id &&
                    'bg-slate-700/60 border-l-2 border-l-indigo-500'
                )}
                onClick={() => handleEventClick(event)}
              >
                <span className="text-base mt-0.5 flex-shrink-0">
                  {eventIcons[event.type]}
                </span>
                <div className="flex-1 min-w-0">
                  <p
                    className={cn(
                      'text-xs font-medium',
                      eventColors[event.type]
                    )}
                  >
                    {event.label}
                  </p>
                  {event.detail && selectedEvent === event.id && (
                    <pre className="text-xs text-slate-500 mt-1 font-mono whitespace-pre-wrap break-all">
                      {event.detail}
                    </pre>
                  )}
                </div>
                <span className="text-xs text-slate-600 font-mono flex-shrink-0">
                  {event.timestamp}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Right panel: Replay viewer (60%) */}
        <div className="flex-1 bg-[#1e293b] border border-slate-700 rounded-xl flex flex-col overflow-hidden">
          {/* Jump to error notification */}
          {jumpTarget && (
            <div className="bg-amber-500/10 border-b border-amber-500/30 px-4 py-2 flex items-center justify-between flex-shrink-0">
              <span className="text-xs text-amber-400 flex items-center gap-2">
                <AlertCircle className="w-3 h-3" />
                Error event selected — jump to this moment in the replay?
              </span>
              <button
                className="text-xs text-amber-400 font-medium hover:text-amber-300 flex items-center gap-1"
                onClick={() => {
                  setProgress(31)
                  setJumpTarget(null)
                }}
              >
                Jump to this moment{' '}
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Replay viewer area */}
          <div className="flex-1 flex items-center justify-center bg-slate-900 m-3 rounded-lg relative min-h-0">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center mx-auto mb-4">
                <Play className="w-8 h-8 text-indigo-400" />
              </div>
              <p className="text-slate-400 text-sm font-medium">
                Replay Player
              </p>
              <p className="text-slate-600 text-xs mt-1">
                rrweb session data loads here
              </p>
              {playing && (
                <p className="text-indigo-400 text-xs mt-2 animate-pulse">
                  ▶ Playing at {speed}×
                </p>
              )}
            </div>
            {/* Mock browser chrome */}
            <div className="absolute top-3 left-3 right-3 bg-slate-800 rounded-lg p-2 flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/50" />
              </div>
              <div className="flex-1 bg-slate-700 rounded px-2 py-0.5 text-xs text-slate-500 font-mono">
                app.example.com/dashboard
              </div>
            </div>
          </div>

          {/* Controls bar */}
          <div className="px-4 py-3 border-t border-slate-700 bg-slate-800/50 flex-shrink-0">
            <div className="flex items-center gap-3 mb-2">
              <button
                className="w-8 h-8 rounded-full bg-indigo-600 hover:bg-indigo-500 flex items-center justify-center transition-colors flex-shrink-0"
                onClick={() => setPlaying(!playing)}
              >
                {playing ? (
                  <Pause className="w-4 h-4 text-white" />
                ) : (
                  <Play className="w-4 h-4 text-white" />
                )}
              </button>
              <div className="flex-1">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>
              <span className="text-xs text-slate-500 font-mono w-16 text-right flex-shrink-0">
                {currentMin}:{String(currentSec).padStart(2, '0')} / 6:12
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                className={cn(
                  'text-xs px-2 py-1 rounded border transition-colors flex items-center gap-1',
                  speed === 2
                    ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10'
                    : 'border-slate-600 text-slate-400 hover:border-slate-500'
                )}
                onClick={() => setSpeed(speed === 1 ? 2 : 1)}
              >
                <FastForward className="w-3 h-3" />
                {speed}×
              </button>
              {errorEvents.length > 0 && (
                <button
                  className="text-xs px-3 py-1 rounded border border-amber-500/50 text-amber-400 hover:bg-amber-500/10 transition-colors ml-auto"
                  onClick={() => {
                    setSelectedEvent(errorEvents[0].id)
                    setJumpTarget(errorEvents[0].id)
                  }}
                >
                  Jump to Error →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
