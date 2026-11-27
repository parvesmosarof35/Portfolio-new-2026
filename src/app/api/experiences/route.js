import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { ensureSeeded } from "@/lib/seedData";
import { requireAdmin } from "@/lib/auth";
import { serializeDoc, serializeList } from "@/lib/serialize";
import { safeRevalidate, stripImmutableFields } from "@/lib/crudHelpers";
import Experience from "@/models/Experience";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    await ensureSeeded();
    const experiences = await Experience.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json(serializeList(experiences));
  } catch (error) {
    console.error("GET /api/experiences error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to fetch experiences." },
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
    if (!data.role || !data.company || !data.period || !data.description) {
      return NextResponse.json(
        { success: false, message: "All experience fields are required." },
        { status: 400 }
      );
    }

    const experience = await Experience.create(data);
    safeRevalidate(["experiences"]);

    return NextResponse.json(serializeDoc(experience), { status: 201 });
  } catch (error) {
    console.error("POST /api/experiences error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to create experience." },
      { status: 500 }
    );
  }
}
