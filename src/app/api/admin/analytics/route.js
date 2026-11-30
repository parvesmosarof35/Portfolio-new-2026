import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import VisitorSession from "@/models/VisitorSession";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getRangeStart(range) {
  const now = new Date();
  if (range === "today") {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    return start;
  }
  if (range === "30d") {
    return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }
  return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
}

export async function GET(request) {
  const { error } = requireAdmin(request);
  if (error) return error;

  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") || "7d";
    const startDate = getRangeStart(range);
    const liveThreshold = new Date(Date.now() - 5 * 60 * 1000);

    await connectDB();

    const matchStage = { lastSeenAt: { $gte: startDate } };

    const [
      summaryAgg,
      liveVisitors,
      countriesAgg,
      citiesAgg,
      devicesAgg,
      referrersAgg,
      topPagesAgg,
      recentSessions,
    ] = await Promise.all([
      VisitorSession.aggregate([
        { $match: matchStage },
        {
          $project: {
            pvCount: { $size: { $ifNull: ["$pageViews", []] } },
            sessionDuration: { $sum: "$pageViews.timeSpentSeconds" },
            avgSessionScroll: { $avg: "$pageViews.scrollDepth" },
          },
        },
        {
          $group: {
            _id: null,
            totalVisitors: { $sum: 1 },
            totalPageviews: { $sum: "$pvCount" },
            avgSessionDurationSeconds: { $avg: "$sessionDuration" },
            avgScrollDepth: { $avg: "$avgSessionScroll" },
          },
        },
      ]),
      VisitorSession.countDocuments({ lastSeenAt: { $gte: liveThreshold } }),
      VisitorSession.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: { country: "$country", countryCode: "$countryCode" },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      VisitorSession.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: { city: "$city", countryCode: "$countryCode" },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      VisitorSession.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: { $ifNull: ["$device.type", "desktop"] },
            count: { $sum: 1 },
          },
        },
      ]),
      VisitorSession.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: { $ifNull: ["$referrer", "direct"] },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      VisitorSession.aggregate([
        { $match: matchStage },
        { $unwind: "$pageViews" },
        {
          $group: {
            _id: "$pageViews.path",
            views: { $sum: 1 },
            avgTime: { $avg: "$pageViews.timeSpentSeconds" },
            avgScroll: { $avg: "$pageViews.scrollDepth" },
          },
        },
        { $sort: { views: -1 } },
        { $limit: 8 },
      ]),
      VisitorSession.find(matchStage)
        .sort({ lastSeenAt: -1 })
        .limit(20)
        .lean(),
    ]);

    const summary = summaryAgg[0] || {
      totalVisitors: 0,
      totalPageviews: 0,
      avgSessionDurationSeconds: 0,
      avgScrollDepth: 0,
    };

    const totalSessions = summary.totalVisitors || 0;
    const pct = (n) =>
      totalSessions > 0 ? Math.round((n / totalSessions) * 100) : 0;

    const topCountries = countriesAgg.map((c) => ({
      country: c._id.country || "Unknown",
      countryCode: c._id.countryCode || "XX",
      count: c.count,
      percentage: pct(c.count),
    }));

    const topCities = citiesAgg.map((c) => ({
      city: c._id.city || "Unknown",
      countryCode: c._id.countryCode || "XX",
      count: c.count,
      percentage: pct(c.count),
    }));

    const deviceMap = { desktop: 0, mobile: 0, tablet: 0 };
    for (const d of devicesAgg) {
      if (d._id in deviceMap) deviceMap[d._id] = d.count;
    }

    const deviceBreakdown = {
      desktop: { count: deviceMap.desktop, percentage: pct(deviceMap.desktop) },
      mobile: { count: deviceMap.mobile, percentage: pct(deviceMap.mobile) },
      tablet: { count: deviceMap.tablet, percentage: pct(deviceMap.tablet) },
    };

    const topReferrers = referrersAgg.map((r) => ({
      source: r._id || "direct",
      count: r.count,
      percentage: pct(r.count),
    }));

    const topPages = topPagesAgg.map((p) => ({
      path: p._id,
      views: p.views,
      avgTimeSeconds: Math.round(p.avgTime || 0),
      avgScrollDepth: Math.round(p.avgScroll || 0),
    }));

    return NextResponse.json({
      range,
      summary: {
        liveVisitors,
        totalVisitors: summary.totalVisitors || 0,
        uniqueSessions: summary.totalVisitors || 0,
        totalPageviews: summary.totalPageviews || 0,
        avgSessionDurationSeconds: Math.round(
          summary.avgSessionDurationSeconds || 0
        ),
        avgScrollDepth: Math.round(summary.avgScrollDepth || 0),
      },
      topCountries,
      topCities,
      deviceBreakdown,
      topReferrers,
      topPages,
      recentSessions: recentSessions.map((s) => ({
        ...s,
        _id: String(s._id),
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/analytics error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to load analytics." },
      { status: 500 }
    );
  }
}
