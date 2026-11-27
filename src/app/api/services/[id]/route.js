import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { buildIdFilter, serializeDoc } from "@/lib/serialize";
import { safeRevalidate, stripImmutableFields } from "@/lib/crudHelpers";
import Service from "@/models/Service";

export const runtime = "nodejs";

export async function PUT(request, context) {
  const { error } = requireAdmin(request);
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    await connectDB();

    const updated = await Service.findOneAndUpdate(
      buildIdFilter(id),
      { $set: stripImmutableFields(body) },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Service not found." },
        { status: 404 }
      );
    }

    safeRevalidate(["services"]);
    return NextResponse.json(serializeDoc(updated));
  } catch (error) {
    console.error("PUT /api/services/[id] error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to update service." },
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

    const deleted = await Service.findOneAndDelete(buildIdFilter(id)).lean();
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Service not found." },
        { status: 404 }
      );
    }

    safeRevalidate(["services"]);
    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("DELETE /api/services/[id] error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to delete service." },
      { status: 500 }
    );
  }
}
