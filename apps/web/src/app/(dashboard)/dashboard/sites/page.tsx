"use client";

import { useEffect, useState } from "react";
import { Globe, Plus, X, Copy, Check } from "lucide-react";

interface Site {
  id: string;
  name: string;
  domain: string;
  createdAt: string;
  sessionCount: number;
  errorCount: number;
}

export default function SitesPage() {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchSites = () => {
    fetch("/api/sites")
      .then((r) => r.json())
      .then((d) => {
        setSites(d.sites ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchSites();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, domain }),
      });
      const d = await res.json();
      if (!res.ok) {
        setError(d.error ?? "Failed to create site");
      } else {
        setName("");
        setDomain("");
        setShowForm(false);
        fetchSites();
      }
    } catch {
      setError("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  const copySnippet = (siteId: string) => {
    navigator.clipboard.writeText(
      `<script src="https://cdn.replaykit.io/tracker.js" data-site="${siteId}"></script>`,
    );
    setCopiedId(siteId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Sites</h1>
          <p className="text-[#8b949e] text-sm mt-1">Manage your tracked websites</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-medium rounded-lg transition-colors"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "Cancel" : "Add Site"}
        </button>
      </div>

      {/* Add site form */}
      {showForm && (
        <div className="bg-[#1c2128] border border-[#30363d] rounded-xl p-5">
          <h2 className="font-semibold text-white text-sm mb-4">New Site</h2>
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#8b949e] mb-1.5 block">Site Name</label>
                <input
                  type="text"
                  placeholder="My App"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-white placeholder-[#8b949e] focus:outline-none focus:border-[#f97316]"
                />
              </div>
              <div>
                <label className="text-xs text-[#8b949e] mb-1.5 block">Domain</label>
                <input
                  type="text"
                  placeholder="myapp.com"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-sm text-white placeholder-[#8b949e] focus:outline-none focus:border-[#f97316]"
                />
              </div>
            </div>
            {error && <p className="text-xs text-red-400">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2.5 bg-[#f97316] hover:bg-[#ea580c] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {submitting ? "Creating…" : "Create Site"}
            </button>
          </form>
        </div>
      )}

      {/* Sites list */}
      {loading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="bg-[#1c2128] border border-[#30363d] rounded-xl p-5 space-y-3">
              {[1, 2, 3].map((j) => (
                <div key={j} className="h-3 bg-[#30363d] rounded animate-pulse w-3/4"></div>
              ))}
            </div>
          ))}
        </div>
      ) : sites.length === 0 ? (
        <div className="bg-[#1c2128] border border-[#30363d] rounded-xl px-5 py-16 text-center">
          <Globe className="w-12 h-12 mx-auto mb-4 text-[#30363d]" />
          <h3 className="text-white font-medium mb-1">No sites yet</h3>
          <p className="text-[#8b949e] text-sm mb-6">Add your first site to start tracking sessions.</p>
          <div className="inline-block bg-[#0d1117] border border-[#30363d] rounded-lg p-3 text-left">
            <code className="text-xs text-[#7ee787]">
              {`<script src="https://cdn.replaykit.io/tracker.js" data-site="YOUR_SITE_ID"></script>`}
            </code>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {sites.map((site) => (
            <div key={site.id} className="bg-[#1c2128] border border-[#30363d] rounded-xl p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-white">{site.name}</h3>
                  <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 bg-[#30363d] text-[#8b949e] text-xs rounded-full">
                    <Globe className="w-3 h-3" />
                    {site.domain}
                  </span>
                </div>
                <div className="text-right text-xs text-[#8b949e]">
                  <div>{site.sessionCount} sessions</div>
                  <div>{site.errorCount} errors</div>
                </div>
              </div>

              {/* Snippet */}
              <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-3 flex items-start justify-between gap-2">
                <code className="text-xs text-[#7ee787] font-mono break-all flex-1">
                  {`<script src="https://cdn.replaykit.io/tracker.js" data-site="${site.id}"></script>`}
                </code>
                <button
                  onClick={() => copySnippet(site.id)}
                  className="flex-shrink-0 p-1 text-[#8b949e] hover:text-white transition-colors"
                  title="Copy snippet"
                >
                  {copiedId === site.id ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
