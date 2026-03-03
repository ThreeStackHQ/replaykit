/**
 * ReplayKit Tracker v0.1
 * Session recording via rrweb, error capture, rage-click detection.
 * 
 * Usage: <script src="https://cdn.replaykit.threestack.io/tracker.js" data-api-key="rk_..." async></script>
 */

declare global {
  interface Window {
    rrweb?: {
      record: (opts: RrwebRecordOptions) => () => void;
      EventType: Record<string, number>;
    };
    __rk_session?: string;
  }
}

interface RrwebRecordOptions {
  emit: (event: unknown) => void;
  maskAllInputs?: boolean;
  maskInputOptions?: Record<string, boolean>;
  blockClass?: string;
  sampling?: {
    mousemove?: number;
    scroll?: number;
  };
}

interface ReplayKitConfig {
  apiKey: string;
  apiUrl: string;
  siteId?: string;
  maskAllInputs?: boolean;
}

(function () {
  const script = document.currentScript as HTMLScriptElement | null;
  const apiKey = script?.getAttribute("data-api-key") ?? "";
  const apiUrl =
    script?.getAttribute("data-api-url") ?? "https://api-replaykit.threestack.io";

  if (!apiKey) {
    console.warn("[ReplayKit] Missing data-api-key attribute.");
    return;
  }

  // ── Session / Visitor ID ────────────────────────────────────────────────
  const SK = "rk_sid";
  const VK = "rk_vid";

  function getOrCreate(key: string, factory: () => string): string {
    try {
      return sessionStorage.getItem(key) ?? (() => {
        const v = factory();
        sessionStorage.setItem(key, v);
        return v;
      })();
    } catch {
      return factory();
    }
  }

  function uuid(): string {
    return crypto.randomUUID?.() ??
      "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
        (parseInt(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (parseInt(c) / 4)))).toString(16)
      );
  }

  const sessionId = getOrCreate(SK, uuid);
  const visitorId = (() => {
    try {
      return localStorage.getItem(VK) ?? (() => {
        const v = uuid();
        localStorage.setItem(VK, v);
        return v;
      })();
    } catch {
      return uuid();
    }
  })();

  // ── Event Buffer ─────────────────────────────────────────────────────────
  let eventBuffer: unknown[] = [];
  let chunkIndex = 0;
  let sessionStarted = false;
  let clickCount = 0;
  let rageClickCount = 0;
  let errorCount = 0;
  const BATCH_SIZE = 50;
  const FLUSH_INTERVAL_MS = 5000;
  const MAX_CHUNK_BYTES = 200_000; // 200KB soft limit per chunk

  // ── Rage Click Detection ─────────────────────────────────────────────────
  const clickTimestamps: number[] = [];
  document.addEventListener("click", () => {
    clickCount++;
    const now = Date.now();
    clickTimestamps.push(now);
    // Keep only last 10 seconds
    while (clickTimestamps.length > 0 && now - clickTimestamps[0] > 3000) {
      clickTimestamps.shift();
    }
    if (clickTimestamps.length >= 3) {
      rageClickCount++;
    }
  }, { passive: true });

  // ── Error Capture ────────────────────────────────────────────────────────
  window.addEventListener("error", (e) => {
    errorCount++;
    sendError({
      message: e.message,
      stack: e.error?.stack ?? "",
      url: e.filename,
      line: e.lineno,
      col: e.colno,
    });
  });

  window.addEventListener("unhandledrejection", (e) => {
    errorCount++;
    sendError({ message: String(e.reason), stack: e.reason?.stack ?? "" });
  });

  function sendError(err: { message: string; stack?: string; url?: string; line?: number; col?: number }) {
    fetch(`${apiUrl}/api/ingest/error`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey, sessionId, siteUrl: location.origin, ...err }),
      keepalive: true,
    }).catch(() => { /* silent */ });
  }

  // ── Flush Events ─────────────────────────────────────────────────────────
  function flush(isFinal = false) {
    if (eventBuffer.length === 0 && !isFinal) return;

    const payload = {
      apiKey,
      sessionId,
      visitorId,
      chunkIndex: chunkIndex++,
      events: eventBuffer.splice(0),
      meta: isFinal ? {
        endedAt: new Date().toISOString(),
        durationMs: Date.now() - sessionStartAt,
        clickCount,
        rageClickCount,
        errorCount,
        exitUrl: location.href,
      } : undefined,
    };

    fetch(`${apiUrl}/api/ingest/chunk`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => { /* silent */ });
  }

  const sessionStartAt = Date.now();
  const flushTimer = setInterval(flush, FLUSH_INTERVAL_MS);
  window.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush(true);
  });
  window.addEventListener("beforeunload", () => {
    clearInterval(flushTimer);
    flush(true);
  });

  // ── Start Session ─────────────────────────────────────────────────────────
  fetch(`${apiUrl}/api/ingest/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      apiKey,
      sessionId,
      visitorId,
      entryUrl: location.href,
      userAgent: navigator.userAgent,
    }),
    keepalive: true,
  }).catch(() => { /* silent */ });

  // ── Load rrweb & Start Recording ─────────────────────────────────────────
  const rrwebScript = document.createElement("script");
  rrwebScript.src = "https://cdn.jsdelivr.net/npm/rrweb@latest/dist/rrweb.min.js";
  rrwebScript.async = true;
  rrwebScript.onload = () => {
    if (!window.rrweb?.record) return;

    window.rrweb.record({
      emit: (event: unknown) => {
        eventBuffer.push(event);
        // Auto-flush if buffer is getting large
        const approxBytes = JSON.stringify(event).length;
        const totalBytes = eventBuffer.reduce((s, e) => s + JSON.stringify(e).length, 0);
        if (totalBytes > MAX_CHUNK_BYTES || eventBuffer.length >= BATCH_SIZE) {
          flush();
        }
      },
      maskAllInputs: true,
      maskInputOptions: { password: true, email: true, creditCard: true },
      blockClass: "rk-ignore",
      sampling: {
        mousemove: 50,   // sample every 50ms
        scroll: 150,
      },
    });
  };
  document.head.appendChild(rrwebScript);
})();
