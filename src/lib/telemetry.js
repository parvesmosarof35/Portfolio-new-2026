"use client";

const COLLECT_ENDPOINT = "/api/analytics/collect";
const SESSION_KEY = "pf_sid";

export function getSessionId() {
  if (typeof window === "undefined") return "";
  try {
    let sid = sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return "";
  }
}

export function sendTelemetry(payload) {
  if (typeof window === "undefined") return;
  const sessionId = getSessionId();
  if (!sessionId) return;

  const body = JSON.stringify({
    sessionId,
    screenResolution: `${window.screen?.width || 0}x${window.screen?.height || 0}`,
    referrer: document.referrer || "",
    ...payload,
  });

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon(COLLECT_ENDPOINT, blob)) return;
    }
    fetch(COLLECT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Telemetry must never disrupt UX
  }
}

export function trackSearchQuery(query, matchedResultsCount) {
  const clean = String(query || "").trim();
  if (clean.length < 2) return;
  sendTelemetry({
    eventType: "search",
    query: clean,
    matchedResultsCount: Number(matchedResultsCount) || 0,
  });
}

export function trackProductInteraction({
  productId,
  name = "",
  slug = "",
  price = 0,
  action = "view",
}) {
  if (!productId) return;
  sendTelemetry({
    eventType: "interaction",
    interaction: { productId, name, slug, price, action },
  });
}
