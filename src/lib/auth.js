import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

function getJwtSecret() {
  return (
    process.env.JWT_SECRET ||
    process.env.CLOUDINARY_API_SECRET ||
    "parves-portfolio-fallback-jwt-secret-2026"
  );
}

export function signAuthToken(payload) {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "7d" });
}

export function verifyAuthToken(token) {
  try {
    return jwt.verify(token, getJwtSecret());
  } catch {
    return null;
  }
}

export function extractBearerToken(request) {
  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.toLowerCase().startsWith("bearer ")) {
    return null;
  }
  return authHeader.slice(7).trim();
}

export function requireAdmin(request) {
  const token = extractBearerToken(request);
  if (!token) {
    return {
      error: NextResponse.json(
        { success: false, message: "Authentication token required." },
        { status: 401 }
      ),
    };
  }

  const decoded = verifyAuthToken(token);
  if (!decoded) {
    return {
      error: NextResponse.json(
        { success: false, message: "Invalid or expired authentication token." },
        { status: 401 }
      ),
    };
  }

  return { admin: decoded };
}
