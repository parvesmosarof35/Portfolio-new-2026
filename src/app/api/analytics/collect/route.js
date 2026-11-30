import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import {
  checkRateLimit,
  detectBotName,
  extractGeoFromHeaders,
  getClientIp,
  hashIp,
  logCrawlerIfBot,
  normalizeReferrer,
  parseUserAgent,
} from "@/lib/analyticsHelpers";
import VisitorSession from "@/models/VisitorSession";
import SearchQueryLog from "@/models/SearchQueryLog";
import NotFoundLog from "@/models/NotFoundLog";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const userAgent = request.headers.get("user-agent") || "";
    const clientIp = getClientIp(request.headers);
    const ipHash = hashIp(clientIp);

    if (!checkRateLimit(ipHash || "anon", 90, 60000)) {
      return NextResponse.json(
        { success: false, message: "Too many telemetry requests." },
        { status: 429 }
      );
    }

    let body = {};
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    const eventType = String(body?.eventType || "pageview");
    const path = String(body?.path || "/").slice(0, 300);

    // If a crawler somehow executes the beacon, log it as a bot and do not pollute VisitorSession
    const botName = detectBotName(userAgent);
    if (botName) {
      await logCrawlerIfBot({
        userAgent,
        path,
        status: eventType === "not_found" ? 404 : 200,
      });
      return NextResponse.json({ success: true, bot: botName });
    }

    await connectDB();

    if (eventType === "search") {
      const query = String(body?.query || "")
        .trim()
        .toLowerCase()
        .slice(0, 120);
      if (query.length < 2) {
        return NextResponse.json({ success: true, ignored: true });
      }
      const matchedResultsCount = Math.max(
        0,
        Number(body?.matchedResultsCount) || 0
      );
      await SearchQueryLog.findOneAndUpdate(
        { query },
        {
          $inc: { hitCount: 1 },
          $set: {
            matchedResultsCount,
            zeroResult: matchedResultsCount === 0,
            lastSearchedAt: new Date(),
          },
        },
        { upsert: true }
      );
      return NextResponse.json({ success: true });
    }

    if (eventType === "not_found") {
      const host = request.headers.get("host") || "";
      const ref = normalizeReferrer(body?.referrer || "", host);
      const doc = await NotFoundLog.findOneAndUpdate(
        { path },
        {
          $inc: { hitCount: 1 },
          $set: { referrer: ref, lastHitAt: new Date() },
        },
        { upsert: true, new: true }
      ).lean();

      return NextResponse.json({
        success: true,
        redirectUrl: doc?.resolved && doc?.redirectUrl ? doc.redirectUrl : "",
      });
    }

    const sessionId = String(body?.sessionId || "").trim().slice(0, 80);
    if (!sessionId) {
      return NextResponse.json(
        { success: false, message: "sessionId is required." },
        { status: 400 }
      );
    }

    const geo = extractGeoFromHeaders(request.headers);
    const parsedUa = parseUserAgent(userAgent);
    const host = request.headers.get("host") || "";
    const referrer = normalizeReferrer(body?.referrer || "", host);
    const screenResolution = String(body?.screenResolution || "").slice(0, 32);
    const now = new Date();

    if (eventType === "interaction" && body?.interaction?.productId) {
      const item = {
        productId: String(body.interaction.productId).slice(0, 80),
        name: String(body.interaction.name || "").slice(0, 120),
        slug: String(body.interaction.slug || "").slice(0, 120),
        price: Number(body.interaction.price) || 0,
        action: ["view", "cart", "inquiry"].includes(body.interaction.action)
          ? body.interaction.action
          : "view",
        interactedAt: now,
      };

      await VisitorSession.findOneAndUpdate(
        { sessionId },
        {
          $setOnInsert: {
            sessionId,
            ipHash,
            country: geo.country,
            countryCode: geo.countryCode,
            region: geo.region,
            city: geo.city,
            device: { ...parsedUa, screenResolution },
            referrer,
            landingPage: path,
            firstSeenAt: now,
          },
          $set: { lastSeenAt: now },
          $push: { productInteractions: { $each: [item], $slice: -50 } },
        },
        { upsert: true }
      );
      return NextResponse.json({ success: true });
    }

    // Default: pageview
    const title = String(body?.title || path).slice(0, 200);
    const timeSpentSeconds = Math.max(
      0,
      Math.min(3600, Number(body?.timeSpentSeconds) || 0)
    );
    const scrollDepth = Math.max(
      0,
      Math.min(100, Number(body?.scrollDepth) || 0)
    );
    const isInitialPing = Boolean(body?.isInitialPing);

    const existing = await VisitorSession.findOne({ sessionId });
    if (!existing) {
      await VisitorSession.create({
        sessionId,
        ipHash,
        country: geo.country,
        countryCode: geo.countryCode,
        region: geo.region,
        city: geo.city,
        device: { ...parsedUa, screenResolution },
        referrer,
        landingPage: path,
        pageViews: [
          {
            path,
            title,
            timeSpentSeconds,
            scrollDepth,
            visitedAt: now,
          },
        ],
        firstSeenAt: now,
        lastSeenAt: now,
      });
      return NextResponse.json({ success: true });
    }

    existing.lastSeenAt = now;
    if (geo.countryCode !== "XX" && existing.countryCode === "XX") {
      existing.country = geo.country;
      existing.countryCode = geo.countryCode;
      existing.region = geo.region;
      existing.city = geo.city;
    }

    const lastPv = existing.pageViews[existing.pageViews.length - 1];
    if (!isInitialPing && lastPv && lastPv.path === path) {
      lastPv.timeSpentSeconds = Math.max(
        lastPv.timeSpentSeconds || 0,
        timeSpentSeconds
      );
      lastPv.scrollDepth = Math.max(lastPv.scrollDepth || 0, scrollDepth);
      if (title) lastPv.title = title;
    } else if (
      isInitialPing &&
      lastPv &&
      lastPv.path === path &&
      now.getTime() - new Date(lastPv.visitedAt).getTime() < 5000
    ) {
      // Deduplicate rapid initial pings on same route
    } else {
      existing.pageViews.push({
        path,
        title,
        timeSpentSeconds,
        scrollDepth,
        visitedAt: now,
      });
      if (existing.pageViews.length > 100) {
        existing.pageViews = existing.pageViews.slice(-100);
      }
    }

    await existing.save();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/analytics/collect error:", error);
    return NextResponse.json(
      { success: false, message: "Telemetry collection error." },
      { status: 500 }
    );
  }
}
