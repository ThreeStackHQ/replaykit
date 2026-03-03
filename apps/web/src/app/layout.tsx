import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'ReplayKit — Session Replay & Error Tracking',
    template: '%s | ReplayKit',
  },
  description:
    'Session replay + JS error tracking at $9/mo. Record user sessions, replay bugs, and fix errors 10× faster. No cookies, GDPR compliant, <2KB script.',
  metadataBase: new URL('https://replaykit.io'),
  openGraph: {
    title: 'ReplayKit — Record. Replay. Fix.',
    description: 'Session replay + JS error tracking at $9/mo',
    url: 'https://replaykit.io',
    siteName: 'ReplayKit',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ReplayKit — Record. Replay. Fix.',
    description: 'Session replay + JS error tracking at $9/mo',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#0f172a] text-slate-100 antialiased">{children}</body>
    </html>
  )
}
