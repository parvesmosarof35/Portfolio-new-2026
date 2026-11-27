import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { ensureSeeded } from "@/lib/seedData";
import { requireAdmin } from "@/lib/auth";
import { buildIdFilter, serializeDoc } from "@/lib/serialize";
import { safeRevalidate, stripImmutableFields } from "@/lib/crudHelpers";
import Project from "@/models/Project";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request, context) {
  try {
    const { id } = await context.params;
    await connectDB();
    await ensureSeeded();

    const project = await Project.findOne(buildIdFilter(id)).lean();
    if (!project) {
      return NextResponse.json(
        { success: false, message: "Project not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(serializeDoc(project));
  } catch (error) {
    console.error("GET /api/projects/[id] error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to fetch project." },
      { status: 500 }
    );
  }
}

export async function PUT(request, context) {
  const { error } = requireAdmin(request);
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    await connectDB();

    const updated = await Project.findOneAndUpdate(
      buildIdFilter(id),
      { $set: stripImmutableFields(body) },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Project not found." },
        { status: 404 }
      );
    }

    safeRevalidate(["projects", `project-${id}`]);
    return NextResponse.json(serializeDoc(updated));
  } catch (error) {
    console.error("PUT /api/projects/[id] error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to update project." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, context) {
  const { error } = requireAdmin(request);
  if (error) return error;

  try {
    const { id } = await context.params;
    await connectDB();

    const deleted = await Project.findOneAndDelete(buildIdFilter(id)).lean();
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Project not found." },
        { status: 404 }
      );
    }

    safeRevalidate(["projects", `project-${id}`]);
    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("DELETE /api/projects/[id] error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to delete project." },
      { status: 500 }
    );
  }
}
