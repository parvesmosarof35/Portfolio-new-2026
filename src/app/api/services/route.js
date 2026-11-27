import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { ensureSeeded } from "@/lib/seedData";
import { requireAdmin } from "@/lib/auth";
import { serializeDoc, serializeList } from "@/lib/serialize";
import { safeRevalidate, stripImmutableFields } from "@/lib/crudHelpers";
import Service from "@/models/Service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    await ensureSeeded();
    const services = await Service.find().sort({ createdAt: 1 }).lean();
    return NextResponse.json(serializeList(services));
  } catch (error) {
    console.error("GET /api/services error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to fetch services." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const { error } = requireAdmin(request);
  if (error) return error;

  try {
    const body = await request.json();
    await connectDB();
    await ensureSeeded();

    const data = stripImmutableFields(body);
    if (!data.title || !data.description) {
      return NextResponse.json(
        { success: false, message: "Service title and description are required." },
        { status: 400 }
      );
    }

    const service = await Service.create(data);
    safeRevalidate(["services"]);

    return NextResponse.json(serializeDoc(service), { status: 201 });
  } catch (error) {
    console.error("POST /api/services error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to create service." },
      { status: 500 }
    );
  }
}
