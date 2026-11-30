import crypto from "node:crypto";
import { connectDB } from "@/lib/mongodb";
import CrawlerLog from "@/models/CrawlerLog";

const BOT_PATTERNS = [
  { name: "Googlebot", re: /googlebot|adsbot-google|mediapartners-google/i },
  { name: "Bingbot", re: /bingbot|msnbot|adidxbot/i },
  { name: "Yandex", re: /yandexbot|yandeximages/i },
  { name: "Applebot", re: /applebot/i },
  { name: "Ahrefs", re: /ahrefsbot/i },
  { name: "Semrush", re: /semrushbot/i },
  { name: "DuckDuckBot", re: /duckduckbot/i },
  { name: "Baidu", re: /baiduspider/i },
  { name: "FacebookBot", re: /facebookexternalhit|meta-externalagent/i },
  { name: "LinkedInBot", re: /linkedinbot/i },
  { name: "Twitterbot", re: /twitterbot/i },
  { name: "GPTBot", re: /gptbot|oai-searchbot|chatgpt-user/i },
  { name: "ClaudeBot", re: /claudebot|anthropic-ai/i },
  { name: "GenericBot", re: /bot|crawler|spider|slurp|lighthouse/i },
];

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

export function detectBotName(userAgent = "") {
  if (!userAgent) return null;
  for (const bot of BOT_PATTERNS) {
    if (bot.re.test(userAgent)) return bot.name;
  }
  return null;
}

export function hashIp(ip = "") {
  if (!ip) return "";
  const salt = process.env.JWT_SECRET || "portfolio-gdpr-salt-2026";
  return crypto
    .createHash("sha256")
    .update(`${ip}:${salt}`)
    .digest("hex")
    .slice(0, 16);
}

export function getClientIp(headersList) {
  const cfIp = headersList.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const forwarded = headersList.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = headersList.get("x-real-ip");
  return realIp ? realIp.trim() : "";
}

export function extractGeoFromHeaders(headersList) {
  const rawCode = (
    headersList.get("cf-ipcountry") ||
    headersList.get("x-vercel-ip-country") ||
    headersList.get("x-country-code") ||
    ""
  )
    .trim()
    .toUpperCase();

  const countryCode =
    rawCode && rawCode !== "XX" && rawCode !== "T1" && rawCode.length === 2
      ? rawCode
      : "XX";

  let country = "Unknown";
  if (countryCode !== "XX") {
    try {
      country = regionNames.of(countryCode) || countryCode;
    } catch {
      country = countryCode;
    }
  }

  const region = (
    headersList.get("cf-region") ||
    headersList.get("x-vercel-ip-country-region") ||
    ""
  ).trim();

  const rawCity = (
    headersList.get("cf-ipcity") ||
    headersList.get("x-vercel-ip-city") ||
    ""
  ).trim();

  let city = "Unknown";
  if (rawCity) {
    try {
      city = decodeURIComponent(rawCity);
    } catch {
      city = rawCity;
    }
  }

  return { country, countryCode, region, city };
}

export function parseUserAgent(ua = "") {
  const lower = ua.toLowerCase();
  let type = "desktop";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(lower)) {
    type = "tablet";
  } else if (/mobile|iphone|ipod|android.*mobi|blackberry|iemobile/i.test(lower)) {
    type = "mobile";
  }

  let os = "Other";
  if (/windows/i.test(ua)) os = "Windows";
  else if (/mac os x|macintosh/i.test(ua)) os = "macOS";
  else if (/android/i.test(ua)) os = "Android";
  else if (/iphone|ipad|ipod/i.test(ua)) os = "iOS";
  else if (/linux/i.test(ua)) os = "Linux";

  let browser = "Other";
  if (/edg\//i.test(ua)) browser = "Edge";
  else if (/opr\//i.test(ua) || /opera/i.test(ua)) browser = "Opera";
  else if (/chrome|crios/i.test(ua)) browser = "Chrome";
  else if (/firefox|fxios/i.test(ua)) browser = "Firefox";
  else if (/safari/i.test(ua)) browser = "Safari";

  return { type, os, browser };
}

export function normalizeReferrer(rawReferrer = "", currentHost = "") {
  if (!rawReferrer) return "direct";
  try {
    const parsed = new URL(rawReferrer);
    const hostname = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (!hostname || (currentHost && hostname === currentHost.replace(/^www\./, "").toLowerCase())) {
      return "direct";
    }
    return hostname;
  } catch {
    return "direct";
  }
}

const rateBuckets = globalThis.__analyticsRateBuckets || new Map();
globalThis.__analyticsRateBuckets = rateBuckets;

export function checkRateLimit(key, maxRequests = 60, windowMs = 60000) {
  if (!key) return true;
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || now - entry.windowStart > windowMs) {
    rateBuckets.set(key, { count: 1, windowStart: now });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

export async function logCrawlerIfBot({ userAgent, path, status = 200 }) {
  const botName = detectBotName(userAgent);
  if (!botName || !process.env.DATABASE_URL) return false;

  try {
    await connectDB();
    await CrawlerLog.create({
      botName,
      path: path || "/",
      userAgent: String(userAgent || "").slice(0, 300),
      status,
      crawledAt: new Date(),
    });
    return true;
  } catch {
    return false;
  }
}
