"use client";
import React, { useState, useEffect, useCallback } from "react";
import {
  Users,
  Eye,
  Clock,
  Smartphone,
  Monitor,
  Tablet,
  Globe,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Search,
  MapPin,
  ArrowUpRight,
  Activity,
} from "lucide-react";

function countryCodeToFlag(code = "") {
  const clean = String(code || "").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(clean) || clean === "XX") return "🌐";
  return String.fromCodePoint(
    ...[...clean].map((c) => 127397 + c.charCodeAt(0))
  );
}

function formatDuration(sec = 0) {
  const s = Math.max(0, Math.round(sec));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem}s`;
}

export default function AnalyticsTab() {
  const [range, setRange] = useState("7d");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sessionFilter, setSessionFilter] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const fetchAnalytics = useCallback(async (selectedRange) => {
    const token = sessionStorage.getItem("token") || "";
    const res = await fetch(`/api/admin/analytics?range=${selectedRange}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.message || "Failed to load analytics");
    }
    return res.json();
  }, []);

  const loadAnalytics = useCallback(
    async (selectedRange) => {
      setLoading(true);
      setError("");
      try {
        const json = await fetchAnalytics(selectedRange);
        setData(json);
      } catch (err) {
        setError(err.message || "Error loading analytics");
      } finally {
        setLoading(false);
      }
    },
    [fetchAnalytics]
  );

  useEffect(() => {
    let active = true;
    fetchAnalytics(range)
      .then((json) => {
        if (active) {
          setData(json);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Error loading analytics");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range, fetchAnalytics]);

  const summary = data?.summary || {
    liveVisitors: 0,
    totalVisitors: 0,
    totalPageviews: 0,
    avgSessionDurationSeconds: 0,
    avgScrollDepth: 0,
  };

  const devices = data?.deviceBreakdown || {
    desktop: { count: 0, percentage: 0 },
    mobile: { count: 0, percentage: 0 },
    tablet: { count: 0, percentage: 0 },
  };

  const sessions = (data?.recentSessions || []).filter((s) => {
    const q = sessionFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      String(s.country || "").toLowerCase().includes(q) ||
      String(s.city || "").toLowerCase().includes(q) ||
      String(s.referrer || "").toLowerCase().includes(q) ||
      String(s.device?.type || "").toLowerCase().includes(q) ||
      String(s.sessionId || "").toLowerCase().includes(q) ||
      (s.pageViews || []).some((pv) =>
        String(pv.path || "").toLowerCase().includes(q)
      )
    );
  });

  const ranges = [
    { label: "Today", value: "today" },
    { label: "Last 7 Days", value: "7d" },
    { label: "Last 30 Days", value: "30d" },
  ];

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Header + Range Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#041E42] dark:text-white flex items-center gap-2">
            <Activity size={22} className="text-[#0084FF]" />
            Visitor Analytics &amp; Geo-Tracking
          </h1>
          <p className="text-xs text-[#526680] dark:text-slate-400 mt-1">
            Privacy-friendly self-hosted telemetry, geo-location, and engagement
            insights.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-white dark:bg-[#051B38] border border-[#DCE8F6] dark:border-[#123361] p-1">
            {ranges.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRange(r.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  range === r.value
                    ? "bg-[#0084FF] text-white"
                    : "text-[#526680] dark:text-slate-300 hover:text-[#041E42]"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => loadAnalytics(range)}
            disabled={loading}
            className="p-2.5 rounded-xl bg-white dark:bg-[#051B38] border border-[#DCE8F6] dark:border-[#123361] text-[#041E42] dark:text-slate-200 hover:border-[#0084FF] cursor-pointer disabled:opacity-50"
            title="Refresh Analytics"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs font-semibold text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#526680] dark:text-slate-400 uppercase">
            <span>Live Visitors</span>
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
          </div>
          <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-2">
            {summary.liveVisitors}
          </p>
          <p className="text-[10px] text-[#526680] dark:text-slate-400 mt-1">
            Active in last 5 mins
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#526680] dark:text-slate-400 uppercase">
            <span>Unique Sessions</span>
            <Users size={15} className="text-[#0084FF]" />
          </div>
          <p className="text-3xl font-black text-[#041E42] dark:text-white mt-2">
            {summary.totalVisitors}
          </p>
          <p className="text-[10px] text-[#526680] dark:text-slate-400 mt-1">
            Distinct browser sessions
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#526680] dark:text-slate-400 uppercase">
            <span>Total Pageviews</span>
            <Eye size={15} className="text-[#0084FF]" />
          </div>
          <p className="text-3xl font-black text-[#006EE6] dark:text-[#38A3FF] mt-2">
            {summary.totalPageviews}
          </p>
          <p className="text-[10px] text-[#526680] dark:text-slate-400 mt-1">
            Avg scroll: {summary.avgScrollDepth}%
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#526680] dark:text-slate-400 uppercase">
            <span>Avg Engagement</span>
            <Clock size={15} className="text-[#0084FF]" />
          </div>
          <p className="text-3xl font-black text-[#041E42] dark:text-white mt-2">
            {formatDuration(summary.avgSessionDurationSeconds)}
          </p>
          <p className="text-[10px] text-[#526680] dark:text-slate-400 mt-1">
            Mean session duration
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#526680] dark:text-slate-400 uppercase">
            <span>Mobile vs Desktop</span>
            <Smartphone size={15} className="text-[#0084FF]" />
          </div>
          <p className="text-xl font-black text-[#041E42] dark:text-white mt-2">
            {devices.mobile.percentage}%{" "}
            <span className="text-xs font-semibold text-[#526680]">Mob</span> /{" "}
            {devices.desktop.percentage}%{" "}
            <span className="text-xs font-semibold text-[#526680]">Desk</span>
          </p>
          <div className="w-full h-2 rounded-full bg-[#F1F6FC] dark:bg-[#021329] overflow-hidden flex mt-2.5">
            <div
              className="bg-[#0084FF] h-full"
              style={{ width: `${devices.mobile.percentage}%` }}
            />
            <div
              className="bg-[#041E42] dark:bg-[#38A3FF] h-full"
              style={{ width: `${devices.desktop.percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Geo-Location + Top Pages + Referrers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Countries */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#041E42] dark:text-white flex items-center gap-1.5">
              <Globe size={16} className="text-[#0084FF]" /> Top Countries
            </h2>
            <span className="text-[10px] font-bold text-[#526680]">
              Geo-Headers
            </span>
          </div>

          {(data?.topCountries || []).length === 0 ? (
            <p className="text-xs text-[#526680] py-6 text-center">
              No geo traffic recorded in this range yet.
            </p>
          ) : (
            <div className="space-y-3">
              {data.topCountries.map((c) => (
                <div key={`${c.countryCode}-${c.country}`} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#041E42] dark:text-slate-200 flex items-center gap-2">
                      <span>{countryCodeToFlag(c.countryCode)}</span>
                      <span>{c.country}</span>
                    </span>
                    <span className="font-bold text-[#006EE6] dark:text-[#38A3FF]">
                      {c.count} ({c.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#F1F6FC] dark:bg-[#021329] overflow-hidden">
                    <div
                      className="h-full bg-[#0084FF] rounded-full"
                      style={{ width: `${Math.max(4, c.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {(data?.topCities || []).length > 0 && (
            <div className="pt-3 border-t border-[#EDF3FA] dark:border-[#123361] space-y-2">
              <h3 className="text-[11px] font-bold text-[#526680] uppercase flex items-center gap-1">
                <MapPin size={12} /> Top Cities
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {data.topCities.map((city) => (
                  <span
                    key={`${city.countryCode}-${city.city}`}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] text-[#041E42] dark:text-slate-200"
                  >
                    {city.city} ({city.count})
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Top Pages */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-[#041E42] dark:text-white flex items-center gap-1.5">
            <Eye size={16} className="text-[#0084FF]" /> Top Pages
          </h2>
          {(data?.topPages || []).length === 0 ? (
            <p className="text-xs text-[#526680] py-6 text-center">
              No pageview data yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {data.topPages.map((p) => (
                <div
                  key={p.path}
                  className="p-3 rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#EDF3FA] dark:border-[#123361] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#041E42] dark:text-slate-100 truncate">
                      {p.path}
                    </p>
                    <p className="text-[10px] text-[#526680] dark:text-slate-400">
                      Avg {formatDuration(p.avgTimeSeconds)} • Scroll{" "}
                      {p.avgScrollDepth}%
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF] text-xs font-extrabold shrink-0">
                    {p.views}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Referrers & Devices */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-[#041E42] dark:text-white flex items-center gap-1.5">
            <ArrowUpRight size={16} className="text-[#0084FF]" /> Top Referrers
          </h2>
          {(data?.topReferrers || []).length === 0 ? (
            <p className="text-xs text-[#526680] py-6 text-center">
              No referrer data yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {data.topReferrers.map((r) => (
                <div
                  key={r.source}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#EDF3FA] dark:border-[#123361] text-xs"
                >
                  <span className="font-bold text-[#041E42] dark:text-slate-200 truncate">
                    {r.source}
                  </span>
                  <span className="font-bold text-[#006EE6] dark:text-[#38A3FF] shrink-0">
                    {r.count} ({r.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-[#EDF3FA] dark:border-[#123361] grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-[#F7FAFE] dark:bg-[#021329]">
              <Monitor size={15} className="mx-auto text-[#0084FF] mb-1" />
              <p className="text-xs font-extrabold text-[#041E42] dark:text-white">
                {devices.desktop.count}
              </p>
              <p className="text-[10px] text-[#526680]">Desktop</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F7FAFE] dark:bg-[#021329]">
              <Smartphone size={15} className="mx-auto text-[#0084FF] mb-1" />
              <p className="text-xs font-extrabold text-[#041E42] dark:text-white">
                {devices.mobile.count}
              </p>
              <p className="text-[10px] text-[#526680]">Mobile</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F7FAFE] dark:bg-[#021329]">
              <Tablet size={15} className="mx-auto text-[#0084FF] mb-1" />
              <p className="text-xs font-extrabold text-[#041E42] dark:text-white">
                {devices.tablet.count}
              </p>
              <p className="text-[10px] text-[#526680]">Tablet</p>
            </div>
          </div>
        </div>
      </div>

      {/* Visitor Session Explorer */}
      <div className="rounded-2xl bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#EDF3FA] dark:border-[#123361] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#041E42] dark:text-white">
              Recent Visitor Sessions ({sessions.length})
            </h2>
            <p className="text-[11px] text-[#526680] dark:text-slate-400">
              Click any session row to inspect its full page trail and time
              spent.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A8C4]"
            />
            <input
              type="text"
              value={sessionFilter}
              onChange={(e) => setSessionFilter(e.target.value)}
              placeholder="Filter country, device, path..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#F7FAFE] dark:bg-[#021329] border border-[#DCE8F6] dark:border-[#123361] focus:outline-none focus:border-[#0084FF] text-[#041E42] dark:text-slate-200"
            />
          </div>
        </div>

        <div className="divide-y divide-[#EDF3FA] dark:divide-[#123361]">
          {sessions.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#526680]">
              No visitor sessions recorded yet. Visit public pages to generate
              live telemetry.
            </div>
          ) : (
            sessions.map((s) => {
              const isExpanded = expandedId === s._id;
              const DevIcon =
                s.device?.type === "mobile"
                  ? Smartphone
                  : s.device?.type === "tablet"
                    ? Tablet
                    : Monitor;
              const totalSec = (s.pageViews || []).reduce(
                (acc, pv) => acc + (pv.timeSpentSeconds || 0),
                0
              );
              return (
                <div key={s._id} className="text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId(isExpanded ? null : s._id)
                    }
                    className="w-full px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#F7FAFE] dark:hover:bg-[#09244A]/50 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-base">
                        {countryCodeToFlag(s.countryCode)}
                      </span>
                      <div>
                        <p className="font-bold text-[#041E42] dark:text-white">
                          {s.country}
                          {s.city && s.city !== "Unknown" ? ` • ${s.city}` : ""}
                        </p>
                        <p className="text-[10px] text-[#526680] font-mono">
                          SID: {String(s.sessionId).slice(0, 8)}...{" "}
                          {s.ipHash ? `• IP#${s.ipHash.slice(0, 6)}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F1F6FC] dark:bg-[#09244A] text-[#041E42] dark:text-slate-200 font-semibold">
                        <DevIcon size={12} className="text-[#0084FF]" />
                        {s.device?.os || "OS"} / {s.device?.browser || "Browser"}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-[#0084FF]/10 text-[#006EE6] dark:text-[#38A3FF] font-bold">
                        {s.referrer || "direct"}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold">
                        {(s.pageViews || []).length} pages •{" "}
                        {formatDuration(totalSec)}
                      </span>
                      {isExpanded ? (
                        <ChevronUp size={15} className="text-[#526680]" />
                      ) : (
                        <ChevronDown size={15} className="text-[#526680]" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-4 pt-1 bg-[#F7FAFE] dark:bg-[#021329]/70 space-y-2">
                      <p className="text-[11px] font-bold text-[#526680] uppercase">
                        Page Journey Trail
                      </p>
                      <div className="space-y-1.5">
                        {(s.pageViews || []).map((pv, i) => (
                          <div
                            key={`${pv.path}-${i}`}
                            className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white dark:bg-[#051B38] border border-[#E2ECF7] dark:border-[#123361]"
                          >
                            <span className="font-bold text-[#041E42] dark:text-slate-200">
                              {i + 1}. {pv.path}
                            </span>
                            <span className="text-[11px] text-[#526680] dark:text-slate-400">
                              Time: {formatDuration(pv.timeSpentSeconds)} •
                              Scroll: {pv.scrollDepth || 0}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
