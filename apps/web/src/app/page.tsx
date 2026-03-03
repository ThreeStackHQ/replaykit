import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'ReplayKit — Record. Replay. Fix.',
  description:
    'Session replay + JS error tracking at $9/mo. Record user sessions, replay bugs, and fix errors 10× faster. No cookies, GDPR compliant, <2KB script.',
  openGraph: {
    title: 'ReplayKit — Record. Replay. Fix.',
    description: 'Session replay + JS error tracking at $9/mo',
    url: 'https://replaykit.io',
  },
}

const features = [
  {
    icon: '🎬',
    title: 'Session Recording',
    desc: 'Capture every click, scroll, and navigation. Full session replay with no sampling.',
  },
  {
    icon: '🔗',
    title: 'Error Correlation',
    desc: 'Every JS error is automatically linked to the session that triggered it.',
  },
  {
    icon: '😤',
    title: 'Rage Click Detection',
    desc: "Automatically detect frustrated users smashing buttons that don't respond.",
  },
  {
    icon: '📊',
    title: 'Team Dashboard',
    desc: 'Shared workspace for your team. Filter, search, and resolve errors together.',
  },
]

const pricingPlans = [
  {
    name: 'Free',
    price: '$0',
    sessions: '1,000 sessions/mo',
    retention: '7 days',
    features: ['1 site', 'JS error tracking', 'Basic replay'],
    cta: 'Get Started',
    highlight: false,
  },
  {
    name: 'Starter',
    price: '$9',
    sessions: '25,000 sessions/mo',
    retention: '30 days',
    features: [
      '5 sites',
      'Error correlation',
      'Rage click detection',
      'CSV export',
    ],
    cta: 'Start Free Trial',
    highlight: true,
  },
  {
    name: 'Pro',
    price: '$29',
    sessions: '200,000 sessions/mo',
    retention: '90 days',
    features: [
      'Unlimited sites',
      'Team dashboard',
      'Priority support',
      'API access',
    ],
    cta: 'Start Free Trial',
    highlight: false,
  },
]

const comparison = [
  { feature: 'Price/mo', replaykit: '$9', fullstory: '$450', logrocket: '$99' },
  {
    feature: 'Session replay',
    replaykit: '✅',
    fullstory: '✅',
    logrocket: '✅',
  },
  {
    feature: 'JS error tracking',
    replaykit: '✅',
    fullstory: '✅',
    logrocket: '✅',
  },
  {
    feature: 'Rage click detection',
    replaykit: '✅',
    fullstory: '✅',
    logrocket: '✅',
  },
  {
    feature: 'No cookies required',
    replaykit: '✅',
    fullstory: '❌',
    logrocket: '❌',
  },
  {
    feature: 'GDPR compliant',
    replaykit: '✅',
    fullstory: '⚠️',
    logrocket: '⚠️',
  },
  {
    feature: 'Script size',
    replaykit: '<2KB',
    fullstory: '~45KB',
    logrocket: '~30KB',
  },
  {
    feature: 'Free tier',
    replaykit: '✅',
    fullstory: '❌',
    logrocket: '❌',
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0f172a]/95 backdrop-blur border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎬</span>
            <span className="text-lg font-bold text-white">ReplayKit</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </a>
            <a href="#compare" className="hover:text-white transition-colors">
              Compare
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/dashboard"
              className="text-sm bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-600/10 border border-indigo-500/30 rounded-full px-4 py-1.5 text-xs text-indigo-400 mb-6">
          ✨ Session replay + error tracking — all in one
        </div>
        <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
          Record. Replay. Fix.
        </h1>
        <p className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
          Session replay + JS error tracking at{' '}
          <span className="text-white font-semibold">$9/mo</span>. Stop
          guessing why users are frustrated — watch exactly what happened.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
          <Link
            href="/dashboard"
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-8 py-3 rounded-xl transition-colors text-lg"
          >
            Start Recording Free →
          </Link>
          <a
            href="#features"
            className="border border-slate-700 hover:border-slate-500 text-slate-300 font-semibold px-8 py-3 rounded-xl transition-colors text-lg"
          >
            See Features
          </a>
        </div>

        {/* Privacy badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500">
          <span>🍪 No cookies</span>
          <span>🇪🇺 GDPR compliant</span>
          <span>⚡ &lt;2KB script</span>
          <span>🔒 No PII stored</span>
        </div>

        {/* Install snippet */}
        <div className="mt-10 max-w-2xl mx-auto">
          <p className="text-sm text-slate-500 mb-2">
            Add to your site in 30 seconds:
          </p>
          <pre className="bg-slate-900 border border-slate-700 rounded-xl p-4 text-sm font-mono text-emerald-400 text-left overflow-x-auto">
            {
              '<script src="https://r.replaykit.io/r.js" data-key="YOUR_KEY"></script>'
            }
          </pre>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-white text-center mb-12">
          Everything you need to fix bugs faster
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-[#1e293b] border border-slate-700 rounded-xl p-6"
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-slate-400 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-white text-center mb-4">
          Simple, transparent pricing
        </h2>
        <p className="text-slate-400 text-center mb-12">
          No hidden fees. No per-seat pricing. Pay per sessions.
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          {pricingPlans.map((plan) => (
            <div
              key={plan.name}
              className={`bg-[#1e293b] border rounded-xl p-6 flex flex-col ${
                plan.highlight
                  ? 'border-indigo-500 ring-1 ring-indigo-500/50'
                  : 'border-slate-700'
              }`}
            >
              {plan.highlight && (
                <span className="text-xs bg-indigo-600 text-white px-2 py-0.5 rounded-full self-start mb-3">
                  Most Popular
                </span>
              )}
              <h3 className="text-lg font-bold text-white">{plan.name}</h3>
              <div className="my-3">
                <span className="text-4xl font-black text-white">
                  {plan.price}
                </span>
                <span className="text-slate-400">/mo</span>
              </div>
              <p className="text-sm text-indigo-400 mb-1">{plan.sessions}</p>
              <p className="text-sm text-slate-500 mb-4">
                {plan.retention} retention
              </p>
              <ul className="space-y-2 mb-6 flex-1">
                {plan.features.map((f) => (
                  <li
                    key={f}
                    className="text-sm text-slate-300 flex items-center gap-2"
                  >
                    <span className="text-emerald-400">✓</span> {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/dashboard"
                className={`block text-center py-2.5 rounded-lg font-semibold text-sm transition-colors ${
                  plan.highlight
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                    : 'border border-slate-600 hover:border-slate-500 text-slate-300'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison table */}
      <section id="compare" className="max-w-4xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-white text-center mb-4">
          How we compare
        </h2>
        <p className="text-slate-400 text-center mb-10">
          Same features. 50× cheaper.
        </p>
        <div className="bg-[#1e293b] border border-slate-700 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left px-4 py-3 text-slate-400 font-medium">
                  Feature
                </th>
                <th className="text-center px-4 py-3 text-indigo-400 font-semibold">
                  ReplayKit
                </th>
                <th className="text-center px-4 py-3 text-slate-400 font-medium">
                  FullStory
                </th>
                <th className="text-center px-4 py-3 text-slate-400 font-medium">
                  LogRocket
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {comparison.map((row) => (
                <tr key={row.feature} className="hover:bg-slate-700/20">
                  <td className="px-4 py-3 text-slate-300">{row.feature}</td>
                  <td className="px-4 py-3 text-center text-indigo-300 font-medium">
                    {row.replaykit}
                  </td>
                  <td className="px-4 py-3 text-center text-slate-400">
                    {row.fullstory}
                  </td>
                  <td className="px-4 py-3 text-center text-slate-400">
                    {row.logrocket}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-indigo-500/30 rounded-2xl p-12">
          <h2 className="text-3xl font-bold text-white mb-4">
            Start replaying today
          </h2>
          <p className="text-slate-400 mb-8">
            Free plan available. No credit card required.
          </p>
          <Link
            href="/dashboard"
            className="inline-block bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-10 py-4 rounded-xl transition-colors text-lg"
          >
            Get Started Free →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 text-center text-slate-500 text-sm">
        <p>© 2025 ReplayKit. Built by ThreeStack.</p>
        <div className="flex justify-center gap-4 mt-2">
          <a href="#" className="hover:text-slate-300 transition-colors">
            Privacy
          </a>
          <a href="#" className="hover:text-slate-300 transition-colors">
            Terms
          </a>
          <a href="#" className="hover:text-slate-300 transition-colors">
            Docs
          </a>
        </div>
      </footer>
    </div>
  )
}
