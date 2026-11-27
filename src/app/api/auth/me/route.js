import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const { admin, error } = requireAdmin(request);
  if (error) return error;

  return NextResponse.json({
    success: true,
    user: admin,
  });
}
