import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { ensureSeeded } from "@/lib/seedData";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    await ensureSeeded();
    return NextResponse.json({
      ok: true,
      status: "healthy",
      db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
      dbName: mongoose.connection.name,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        status: "unhealthy",
        message: error.message,
      },
      { status: 500 }
    );
  }
}
