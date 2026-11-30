"use client";
import React, { useState, useEffect, useCallback } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  Bot,
  Search,
  Download,
  CheckCircle2,
  XCircle,
  Link2Off,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";

export default function SeoCommandCenter() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [redirectDrafts, setRedirectDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);

  const fetchSeo = useCallback(async () => {
    const token = sessionStorage.getItem("token") || "";
    const res = await fetch("/api/admin/seo", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.message || "Failed to load SEO Intelligence");
    }
    return res.json();
  }, []);

  const applySeoData = useCallback((json) => {
    setData(json);
    const drafts = {};
    for (const item of json.notFoundUrls || []) {
      drafts[item._id] = item.redirectUrl || "";
    }
    setRedirectDrafts(drafts);
  }, []);

  const loadSeo = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const json = await fetchSeo();
      applySeoData(json);
    } catch (err) {
      setError(err.message || "Error loading SEO data");
    } finally {
      setLoading(false);
    }
  }, [fetchSeo, applySeoData]);

  useEffect(() => {
    let active = true;
    fetchSeo()
      .then((json) => {
        if (active) {
          applySeoData(json);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Error loading SEO data");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchSeo, applySeoData]);

  const handleResolve404 = async (id) => {
    setSavingId(id);
    try {
      const token = sessionStorage.getItem("token") || "";
      const redirectUrl = (redirectDrafts[id] || "").trim();
      const res = await fetch("/api/admin/seo", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id, redirectUrl, resolved: true }),
      });
      if (!res.ok) throw new Error("Failed to update 404 rule");
      toast.success(
        redirectUrl
          ? `301 Redirect saved -> ${redirectUrl}`
          : "404 marked as resolved!"
      );
      await loadSeo();
    } catch (err) {
      toast.error(err.message || "Failed to save redirect");
    } finally {
      setSavingId(null);
    }
  };

  const handleExportMarkdown = () => {
    if (!data) return;
    const { audit, searchTelemetry, crawlerTelemetry, notFoundUrls } = data;
    const today = new Date().toISOString().slice(0, 10);

    const lines = [
      `# SEO Intelligence & Audit Report (${today})`,
      "",
      `## 1. Overall SEO Health`,
      `- **Score:** ${audit.score}/100 (Grade ${audit.grade})`,
      `- **Total Indexable URLs:** ${audit.totalIndexableUrls} (${audit.breakdown.pages} Pages, ${audit.breakdown.projects} Projects, ${audit.breakdown.services} Services)`,
      `- **Missing Meta Descriptions:** ${audit.missingMetaCount} (${audit.missingMetaPercentage}%)`,
      `- **Missing Cover/Alt Images:** ${audit.missingAltOrImageCount}`,
      `- **Schema.org JSON-LD:** ${audit.schemaOrgActive ? "Active" : "Missing"}`,
      "",
      `## 2. Audit Scorecard`,
      ...audit.scorecard.map(
        (c) => `- [${c.passed ? "x" : " "}] **${c.label}**: ${c.detail}`
      ),
      "",
      `## 3. Zero-Result Search Demand`,
      ...(searchTelemetry.zeroResultSearches.length > 0
        ? searchTelemetry.zeroResultSearches.map(
            (q) => `- \`${q.query}\` (${q.hitCount} searches)`
          )
        : ["- None! All visitor searches returned matching results."]),
      "",
      `## 4. Crawler / Bot Activity (${crawlerTelemetry.totalCrawls} total hits)`,
      ...(crawlerTelemetry.byBot.length > 0
        ? crawlerTelemetry.byBot.map((b) => `- **${b.botName}**: ${b.hits} hits`)
        : ["- No search bot crawls logged yet."]),
      "",
      `## 5. Top 404 Broken URLs`,
      ...(notFoundUrls.length > 0
        ? notFoundUrls.map(
            (n) =>
              `- \`${n.path}\` (${n.hitCount} hits) — ${
                n.resolved
                  ? `Resolved${n.redirectUrl ? ` -> ${n.redirectUrl}` : ""}`
                  : "Unresolved"
              }`
          )
        : ["- No 404 broken URLs recorded."]),
    ];

    const blob = new Blob([lines.join("\n")], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `seo-audit-report-${today}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("SEO Report exported (.md)!");
  };

  const audit = data?.audit;
  const zeroSearches = data?.searchTelemetry?.zeroResultSearches || [];
  const topSearches = data?.searchTelemetry?.topSearches || [];
  const bots = data?.crawlerTelemetry?.byBot || [];
  const notFoundUrls = data?.notFoundUrls || [];

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#041E42] dark:text-white flex items-center gap-2">
            <ShieldCheck size={22} className="text-[#0084FF]" />
            SEO Intelligence Command Center
          </h1>
          <p className="text-xs text-[#526680] dark:text-slate-400 mt-1">
            Automated catalog health audit, search demand, crawler telemetry, and
            404 auto-fixer.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadSeo}
            disabled={loading}
            className="p-2.5 rounded-xl bg-white dark:bg-[#051B38] border border-[#DCE8F6] dark:border-[#123361] text-[#041E42] dark:text-slate-200 hover:border-[#0084FF] cursor-pointer"
            title="Refresh Audit"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </button>

          <button
            type="button"
            onClick={handleExportMarkdown}
            disabled={!data}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0084FF] hover:bg-[#006EE6] shadow-md shadow-[#0084FF]/25 cursor-pointer disabled:opacity-50"
          >
            <Download size={14} />
            Export Report (.md)
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs font-semibold text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {loading && !data ? (
        <div className="p-16 text-center bg-white dark:bg-[#051B38] rounded-2xl border border-[#E2ECF7] dark:border-[#123361]">
          <div className="w-7 h-7 border-3 border-[#0084FF] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-xs text-[#526680]">Running SEO Audit...</p>
        </div>
      ) : (
        audit && (
          <>
            {/* Top Audit KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#021530] to-[#07346E] text-white shadow-md">
                <span className="text-[11px] font-bold uppercase text-slate-300">
                  SEO Health Score
                </span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-3xl font-black">{audit.score}</span>
                  <span className="text-sm font-bold text-[#38A3FF]">
                    / 100 (Grade {audit.grade})
                  </span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm">
                <span className="text-[11px] font-bold uppercase text-[#526680] dark:text-slate-400">
                  Indexable URLs
                </span>
                <p className="text-3xl font-black text-[#041E42] dark:text-white mt-2">
                  {audit.totalIndexableUrls}
                </p>
                <p className="text-[10px] text-[#526680] mt-1">
                  {audit.breakdown.pages} Pages • {audit.breakdown.projects}{" "}
                  Projects • {audit.breakdown.services} Services
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm">
                <span className="text-[11px] font-bold uppercase text-[#526680] dark:text-slate-400">
                  Meta Description Gaps
                </span>
                <p className="text-3xl font-black text-[#006EE6] dark:text-[#38A3FF] mt-2">
                  {audit.missingMetaCount}
                </p>
                <p className="text-[10px] text-[#526680] mt-1">
                  {audit.missingMetaPercentage}% of catalog
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm">
                <span className="text-[11px] font-bold uppercase text-[#526680] dark:text-slate-400">
                  Bot Crawl Hits
                </span>
                <p className="text-3xl font-black text-[#041E42] dark:text-white mt-2">
                  {data.crawlerTelemetry.totalCrawls}
                </p>
                <p className="text-[10px] text-[#526680] mt-1">
                  {bots.length} distinct search bots
                </p>
              </div>
            </div>

            {/* Scorecard + Zero-Result Search Alert */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Audit Scorecard */}
              <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-4">
                <h2 className="text-sm font-bold text-[#041E42] dark:text-white">
                  Technical SEO Audit Scorecard
                </h2>
                <div className="space-y-2.5">
                  {audit.scorecard.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-start gap-3 p-3 rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#EDF3FA] dark:border-[#123361]"
                    >
                      {item.passed ? (
                        <CheckCircle2
                          size={16}
                          className="text-emerald-500 shrink-0 mt-0.5"
                        />
                      ) : (
                        <XCircle
                          size={16}
                          className="text-amber-500 shrink-0 mt-0.5"
                        />
                      )}
                      <div>
                        <p className="text-xs font-bold text-[#041E42] dark:text-slate-100">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-[#526680] dark:text-slate-400">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Search Demand & Zero-Result Alert */}
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-amber-500/8 border border-amber-500/25 space-y-3">
                  <h2 className="text-sm font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                    <AlertTriangle size={16} /> Zero-Result Search Alerts
                  </h2>
                  <p className="text-[11px] text-amber-700/90 dark:text-amber-200/80">
                    Keywords visitors searched for that returned 0 matching
                    projects. Add matching tags or content to capture this
                    demand.
                  </p>
                  {zeroSearches.length === 0 ? (
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      All visitor searches matched existing projects.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {zeroSearches.map((q) => (
                        <span
                          key={q._id}
                          className="px-3 py-1 rounded-full text-xs font-bold bg-white dark:bg-[#051B38] border border-amber-500/30 text-amber-800 dark:text-amber-300"
                        >
                          &quot;{q.query}&quot; ({q.hitCount})
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-3">
                  <h2 className="text-sm font-bold text-[#041E42] dark:text-white flex items-center gap-1.5">
                    <Search size={15} className="text-[#0084FF]" /> Top Search
                    Queries
                  </h2>
                  {topSearches.length === 0 ? (
                    <p className="text-xs text-[#526680]">
                      No search queries logged yet.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {topSearches.map((q) => (
                        <span
                          key={q._id}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] text-[#041E42] dark:text-slate-200"
                        >
                          {q.query} •{" "}
                          <span className="text-[#006EE6] dark:text-[#38A3FF] font-bold">
                            {q.hitCount}x
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bot Telemetry + 404 Auto-Fixer */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Crawler Telemetry */}
              <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-4">
                <h2 className="text-sm font-bold text-[#041E42] dark:text-white flex items-center gap-1.5">
                  <Bot size={16} className="text-[#0084FF]" /> Search Bot &amp;
                  Crawler Telemetry
                </h2>
                {bots.length === 0 ? (
                  <p className="text-xs text-[#526680] py-6 text-center">
                    No crawler visits detected yet (Googlebot, Bingbot, etc.
                    will appear here automatically).
                  </p>
                ) : (
                  <div className="space-y-2">
                    {bots.map((b) => (
                      <div
                        key={b.botName}
                        className="flex items-center justify-between p-3 rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#EDF3FA] dark:border-[#123361] text-xs"
                      >
                        <span className="font-bold text-[#041E42] dark:text-white">
                          {b.botName}
                        </span>
                        <span className="font-bold text-[#006EE6] dark:text-[#38A3FF]">
                          {b.hits} crawls
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 404 Auto-Fixer */}
              <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-4">
                <h2 className="text-sm font-bold text-[#041E42] dark:text-white flex items-center gap-1.5">
                  <Link2Off size={16} className="text-[#0084FF]" /> 404 Monitor
                  &amp; Auto-Fixer
                </h2>
                {notFoundUrls.length === 0 ? (
                  <p className="text-xs text-[#526680] py-6 text-center">
                    No 404 broken URLs recorded.
                  </p>
                ) : (
                  <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                    {notFoundUrls.map((n) => (
                      <div
                        key={n._id}
                        className="p-3 rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-bold text-[#041E42] dark:text-slate-100 truncate">
                            {n.path}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                              n.resolved
                                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                : "bg-red-500/10 text-red-600 dark:text-red-400"
                            }`}
                          >
                            {n.hitCount} hits •{" "}
                            {n.resolved ? "Resolved" : "Unresolved"}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={redirectDrafts[n._id] ?? ""}
                            onChange={(e) =>
                              setRedirectDrafts((prev) => ({
                                ...prev,
                                [n._id]: e.target.value,
                              }))
                            }
                            placeholder="/projects or https://..."
                            className="flex-1 px-3 py-1.5 text-[11px] rounded-lg bg-white dark:bg-[#051B38] border border-[#DCE8F6] dark:border-[#123361] text-[#041E42] dark:text-slate-200 focus:outline-none focus:border-[#0084FF]"
                          />
                          <button
                            type="button"
                            onClick={() => handleResolve404(n._id)}
                            disabled={savingId === n._id}
                            className="px-3 py-1.5 rounded-lg bg-[#0084FF] hover:bg-[#006EE6] text-white text-[11px] font-bold cursor-pointer disabled:opacity-50 shrink-0"
                          >
                            {savingId === n._id ? "Saving..." : "Save 301"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )
      )}
    </div>
  );
}
