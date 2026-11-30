import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import Profile from "@/models/Profile";
import Project from "@/models/Project";
import Service from "@/models/Service";
import SearchQueryLog from "@/models/SearchQueryLog";
import CrawlerLog from "@/models/CrawlerLog";
import NotFoundLog from "@/models/NotFoundLog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const { error } = requireAdmin(request);
  if (error) return error;

  try {
    await connectDB();

    const [
      profile,
      projects,
      services,
      topSearches,
      zeroResultSearches,
      crawlerAgg,
      recentCrawls,
      notFoundUrls,
    ] = await Promise.all([
      Profile.findOne().lean(),
      Project.find().lean(),
      Service.find().lean(),
      SearchQueryLog.find().sort({ hitCount: -1 }).limit(15).lean(),
      SearchQueryLog.find({ zeroResult: true })
        .sort({ hitCount: -1, lastSearchedAt: -1 })
        .limit(15)
        .lean(),
      CrawlerLog.aggregate([
        {
          $group: {
            _id: "$botName",
            hits: { $sum: 1 },
            lastCrawledAt: { $max: "$crawledAt" },
          },
        },
        { $sort: { hits: -1 } },
      ]),
      CrawlerLog.find().sort({ crawledAt: -1 }).limit(15).lean(),
      NotFoundLog.find().sort({ hitCount: -1, lastHitAt: -1 }).limit(20).lean(),
    ]);

    const staticPagesCount = 5; // /, /about, /services, /projects, /contact
    const totalIndexableUrls =
      staticPagesCount + projects.length + services.length;

    const missingMetaItems = [];
    if (!profile?.shortBio?.trim()) missingMetaItems.push("Profile shortBio");
    for (const p of projects) {
      if (!p.description || p.description.trim().length < 30) {
        missingMetaItems.push(`Project: ${p.title}`);
      }
    }
    for (const s of services) {
      if (!s.description || s.description.trim().length < 20) {
        missingMetaItems.push(`Service: ${s.title}`);
      }
    }

    const missingImagesCount =
      (profile?.avatarUrl ? 0 : 1) +
      projects.filter((p) => !p.imageUrl || !p.title).length;

    const missingMetaPct =
      totalIndexableUrls > 0
        ? Math.round((missingMetaItems.length / totalIndexableUrls) * 100)
        : 0;

    const unresolved404Count = notFoundUrls.filter((n) => !n.resolved).length;

    // Score calculation (0 - 100)
    let score = 100;
    score -= Math.min(25, missingMetaItems.length * 5);
    score -= Math.min(20, missingImagesCount * 5);
    score -= Math.min(20, unresolved404Count * 4);
    score -= Math.min(15, zeroResultSearches.length * 3);
    score = Math.max(0, Math.min(100, score));

    const grade =
      score >= 90 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : "D";

    const scorecard = [
      {
        key: "sitemap",
        label: "Dynamic XML Sitemap (/sitemap.xml)",
        passed: true,
        detail: `${totalIndexableUrls} indexable URLs indexed`,
      },
      {
        key: "robots",
        label: "Robots.txt Directives (/robots.txt)",
        passed: true,
        detail: "Public routes allowed, /dashboard & /api disallowed",
      },
      {
        key: "jsonld",
        label: "Schema.org Person / Portfolio JSON-LD",
        passed: Boolean(profile?.name),
        detail: profile?.name
          ? `Active for ${profile.name}`
          : "Missing profile name",
      },
      {
        key: "opengraph",
        label: "OpenGraph & Meta Descriptions",
        passed: missingMetaItems.length === 0,
        detail:
          missingMetaItems.length === 0
            ? "All pages and projects have rich descriptions"
            : `${missingMetaItems.length} item(s) need longer meta descriptions`,
      },
      {
        key: "brokenLinks",
        label: "404 Broken URLs Check",
        passed: unresolved404Count === 0,
        detail:
          unresolved404Count === 0
            ? "Zero unresolved 404 paths"
            : `${unresolved404Count} unresolved 404 path(s) detected`,
      },
    ];

    return NextResponse.json({
      audit: {
        score,
        grade,
        totalIndexableUrls,
        breakdown: {
          pages: staticPagesCount,
          projects: projects.length,
          services: services.length,
        },
        missingMetaCount: missingMetaItems.length,
        missingMetaPercentage: missingMetaPct,
        missingMetaItems,
        missingAltOrImageCount: missingImagesCount,
        schemaOrgActive: Boolean(profile?.name),
        scorecard,
      },
      searchTelemetry: {
        topSearches: topSearches.map((s) => ({ ...s, _id: String(s._id) })),
        zeroResultSearches: zeroResultSearches.map((s) => ({
          ...s,
          _id: String(s._id),
        })),
      },
      crawlerTelemetry: {
        totalCrawls: crawlerAgg.reduce((acc, c) => acc + c.hits, 0),
        byBot: crawlerAgg.map((c) => ({
          botName: c._id,
          hits: c.hits,
          lastCrawledAt: c.lastCrawledAt,
        })),
        recentCrawls: recentCrawls.map((c) => ({ ...c, _id: String(c._id) })),
      },
      notFoundUrls: notFoundUrls.map((n) => ({ ...n, _id: String(n._id) })),
    });
  } catch (error) {
    console.error("GET /api/admin/seo error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to load SEO audit." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  const { error } = requireAdmin(request);
  if (error) return error;

  try {
    const body = await request.json();
    const id = String(body?.id || "");
    const redirectUrl = String(body?.redirectUrl || "").trim();
    const resolved = body?.resolved !== undefined ? Boolean(body.resolved) : true;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Valid 404 log ID is required." },
        { status: 400 }
      );
    }

    await connectDB();
    const updated = await NotFoundLog.findByIdAndUpdate(
      id,
      { $set: { redirectUrl, resolved } },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "404 log entry not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      item: { ...updated, _id: String(updated._id) },
    });
  } catch (error) {
    console.error("PATCH /api/admin/seo error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to update 404 rule." },
      { status: 500 }
    );
  }
}
