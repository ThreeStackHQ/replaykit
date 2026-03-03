import Link from "next/link";
import { Play, Eye, Bug, MousePointerClick, Shield, Check, X } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0d1117] text-[#e6edf3]">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-[#30363d] bg-[#0d1117]/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-6 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#f97316] rounded flex items-center justify-center">
              <Play className="w-4 h-4 text-white fill-white" />
            </div>
            <span className="font-bold text-lg text-white">ReplayKit</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-[#8b949e]">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#" className="hover:text-white transition-colors">Docs</a>
          </div>
          <Link
            href="/dashboard"
            className="px-4 py-2 bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-medium rounded-lg transition-colors"
          >
            Start Free →
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#f97316]/10 border border-[#f97316]/20 rounded-full text-[#f97316] text-sm mb-6">
          <span className="w-2 h-2 bg-[#f97316] rounded-full animate-pulse"></span>
          Free forever for indie devs
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight mb-6">
          See exactly what users<br />
          <span className="text-[#f97316]">do on your app</span>
        </h1>
        <p className="text-xl text-[#8b949e] mb-10 max-w-2xl mx-auto">
          Session replay + JS error tracking. FullStory at 1/50th the price.
          Free forever for indie devs.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link
            href="/dashboard"
            className="px-8 py-3 bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold rounded-lg transition-colors"
          >
            Start for Free
          </Link>
          <a
            href="#features"
            className="px-8 py-3 border border-[#30363d] hover:border-[#f97316] text-[#e6edf3] font-semibold rounded-lg transition-colors"
          >
            Watch Demo
          </a>
        </div>

        {/* Code snippet */}
        <div className="mx-auto max-w-2xl">
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden text-left">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-[#30363d]">
              <div className="w-3 h-3 rounded-full bg-[#ff5f57]"></div>
              <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
              <div className="w-3 h-3 rounded-full bg-[#28ca41]"></div>
              <span className="ml-2 text-xs text-[#8b949e]">HTML</span>
            </div>
            <div className="p-4 font-mono text-sm">
              <span className="text-[#8b949e]">&lt;</span>
              <span className="text-[#7ee787]">script</span>
              <span className="text-[#8b949e]"> </span>
              <span className="text-[#79c0ff]">src</span>
              <span className="text-[#8b949e]">=</span>
              <span className="text-[#a5d6ff]">&quot;https://cdn.replaykit.io/tracker.js&quot;</span>
              <br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
              <span className="text-[#79c0ff]">data-site</span>
              <span className="text-[#8b949e]">=</span>
              <span className="text-[#f97316]">&quot;YOUR_SITE_ID&quot;</span>
              <span className="text-[#8b949e]">&gt;&lt;/</span>
              <span className="text-[#7ee787]">script</span>
              <span className="text-[#8b949e]">&gt;</span>
            </div>
          </div>
          <p className="text-xs text-[#8b949e] mt-2">One script tag. No configuration needed.</p>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-3xl font-bold text-center text-white mb-4">Everything you need</h2>
        <p className="text-center text-[#8b949e] mb-12">Built for indie developers who want real answers, not enterprise bloat.</p>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: <Eye className="w-6 h-6 text-[#f97316]" />,
              title: "Session Replay",
              desc: "Record every click, scroll, and interaction. Watch exactly what your users experience.",
            },
            {
              icon: <Bug className="w-6 h-6 text-[#f97316]" />,
              title: "Error Correlation",
              desc: "See what broke and watch the session that triggered it. Debug in minutes, not hours.",
            },
            {
              icon: <MousePointerClick className="w-6 h-6 text-[#f97316]" />,
              title: "Rage Click Detection",
              desc: "Automatically detect frustration. Know exactly where users get stuck.",
            },
            {
              icon: <Shield className="w-6 h-6 text-[#f97316]" />,
              title: "Privacy First",
              desc: "No PII captured by default. Passwords, credit cards, and personal data are always masked.",
            },
          ].map((f) => (
            <div key={f.title} className="bg-[#1c2128] border border-[#30363d] rounded-xl p-6">
              <div className="mb-4">{f.icon}</div>
              <h3 className="font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-[#8b949e]">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison table */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-3xl font-bold text-center text-white mb-4">Why ReplayKit?</h2>
        <p className="text-center text-[#8b949e] mb-12">Same features. 50x cheaper.</p>
        <div className="overflow-x-auto">
          <table className="w-full border border-[#30363d] rounded-xl overflow-hidden">
            <thead>
              <tr className="bg-[#161b22]">
                <th className="text-left px-6 py-4 text-[#8b949e] font-medium">Feature</th>
                <th className="px-6 py-4 text-[#f97316] font-bold">ReplayKit</th>
                <th className="px-6 py-4 text-[#8b949e] font-medium">FullStory</th>
                <th className="px-6 py-4 text-[#8b949e] font-medium">LogRocket</th>
                <th className="px-6 py-4 text-[#8b949e] font-medium">Hotjar</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Price", "$0–$29/mo", "$450/mo", "$99/mo", "$99/mo"],
                ["Sessions/mo", "1K–100K", "5K", "1K", "35 sessions"],
                ["Error Tracking", "✓", "✓", "✓", "✗"],
                ["Rage Clicks", "✓", "✓", "✓", "✓"],
                ["Free Plan", "✓", "✗", "✗", "✗"],
              ].map(([row, rk, fs, lr, hj], i) => (
                <tr key={row} className={`border-t border-[#30363d] ${i % 2 === 0 ? "bg-[#0d1117]" : "bg-[#1c2128]/30"}`}>
                  <td className="px-6 py-4 text-[#8b949e] text-sm">{row}</td>
                  <td className="px-6 py-4 text-center text-white font-medium text-sm">{rk}</td>
                  <td className="px-6 py-4 text-center text-[#8b949e] text-sm">{fs}</td>
                  <td className="px-6 py-4 text-center text-[#8b949e] text-sm">{lr}</td>
                  <td className="px-6 py-4 text-center text-[#8b949e] text-sm">{hj}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-3xl font-bold text-center text-white mb-4">Simple pricing</h2>
        <p className="text-center text-[#8b949e] mb-12">No surprises. Cancel anytime.</p>
        <div className="grid md:grid-cols-3 gap-6">
          {/* Free */}
          <div className="bg-[#1c2128] border border-[#30363d] rounded-xl p-8">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-1">Free</h3>
              <div className="text-3xl font-bold text-white">$0<span className="text-lg font-normal text-[#8b949e]">/mo</span></div>
            </div>
            <ul className="space-y-3 mb-8">
              {["1 site", "1,000 sessions/mo", "7-day retention", "JS error tracking", "Community support"].map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-[#8b949e]">
                  <Check className="w-4 h-4 text-[#f97316] flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/dashboard" className="block text-center py-2.5 border border-[#30363d] hover:border-[#f97316] text-white rounded-lg transition-colors">
              Start Free
            </Link>
          </div>

          {/* Starter */}
          <div className="bg-[#1c2128] border-2 border-[#f97316] rounded-xl p-8 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#f97316] text-white text-xs font-medium rounded-full">
              Most Popular
            </div>
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-1">Starter</h3>
              <div className="text-3xl font-bold text-white">$9<span className="text-lg font-normal text-[#8b949e]">/mo</span></div>
            </div>
            <ul className="space-y-3 mb-8">
              {["5 sites", "10,000 sessions/mo", "30-day retention", "JS error tracking", "Email support"].map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-[#8b949e]">
                  <Check className="w-4 h-4 text-[#f97316] flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/dashboard/billing" className="block text-center py-2.5 bg-[#f97316] hover:bg-[#ea580c] text-white font-medium rounded-lg transition-colors">
              Get Starter
            </Link>
          </div>

          {/* Pro */}
          <div className="bg-[#1c2128] border border-[#30363d] rounded-xl p-8">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-1">Pro</h3>
              <div className="text-3xl font-bold text-white">$29<span className="text-lg font-normal text-[#8b949e]">/mo</span></div>
            </div>
            <ul className="space-y-3 mb-8">
              {["Unlimited sites", "100K sessions/mo", "90-day retention", "JS error tracking", "SSO / SAML", "Priority support"].map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-[#8b949e]">
                  <Check className="w-4 h-4 text-[#f97316] flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/dashboard/billing" className="block text-center py-2.5 border border-[#30363d] hover:border-[#f97316] text-white rounded-lg transition-colors">
              Get Pro
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#30363d] py-8">
        <div className="mx-auto max-w-6xl px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-[#f97316] rounded flex items-center justify-center">
              <Play className="w-3 h-3 text-white fill-white" />
            </div>
            <span className="text-sm text-[#8b949e]">© 2026 ReplayKit</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-[#8b949e]">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
