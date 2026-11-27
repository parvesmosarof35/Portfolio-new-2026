import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { ensureSeeded } from "@/lib/seedData";
import { requireAdmin } from "@/lib/auth";
import { serializeDoc, serializeList } from "@/lib/serialize";
import { safeRevalidate, stripImmutableFields } from "@/lib/crudHelpers";
import Project from "@/models/Project";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    await ensureSeeded();
    const projects = await Project.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json(serializeList(projects));
  } catch (error) {
    console.error("GET /api/projects error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to fetch projects." },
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
        { success: false, message: "Project title and description are required." },
        { status: 400 }
      );
    }

    const project = await Project.create(data);
    safeRevalidate(["projects"]);

    return NextResponse.json(serializeDoc(project), { status: 201 });
  } catch (error) {
    console.error("POST /api/projects error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to create project." },
      { status: 500 }
    );
  }
}
