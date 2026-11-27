import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { buildIdFilter, serializeDoc } from "@/lib/serialize";
import { safeRevalidate, stripImmutableFields } from "@/lib/crudHelpers";
import Experience from "@/models/Experience";

export const runtime = "nodejs";

export async function PUT(request, context) {
  const { error } = requireAdmin(request);
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    await connectDB();

    const updated = await Experience.findOneAndUpdate(
      buildIdFilter(id),
      { $set: stripImmutableFields(body) },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Experience not found." },
        { status: 404 }
      );
    }

    safeRevalidate(["experiences"]);
    return NextResponse.json(serializeDoc(updated));
  } catch (error) {
    console.error("PUT /api/experiences/[id] error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to update experience." },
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

    const deleted = await Experience.findOneAndDelete(buildIdFilter(id)).lean();
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Experience not found." },
        { status: 404 }
      );
    }

    safeRevalidate(["experiences"]);
    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("DELETE /api/experiences/[id] error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to delete experience." },
      { status: 500 }
    );
  }
}
