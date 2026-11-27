import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { buildIdFilter, serializeDoc } from "@/lib/serialize";
import Message from "@/models/Message";

export const runtime = "nodejs";

export async function PATCH(request, context) {
  const { error } = requireAdmin(request);
  if (error) return error;

  try {
    const { id } = await context.params;
    await connectDB();

    const updated = await Message.findOneAndUpdate(
      buildIdFilter(id),
      { $set: { read: true } },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Message not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(serializeDoc(updated));
  } catch (error) {
    console.error("PATCH /api/messages/[id]/read error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to mark message as read." },
      { status: 500 }
    );
  }
}
