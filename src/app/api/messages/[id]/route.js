import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { buildIdFilter } from "@/lib/serialize";
import Message from "@/models/Message";

export const runtime = "nodejs";

export async function DELETE(request, context) {
  const { error } = requireAdmin(request);
  if (error) return error;

  try {
    const { id } = await context.params;
    await connectDB();

    const deleted = await Message.findOneAndDelete(buildIdFilter(id)).lean();
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Message not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("DELETE /api/messages/[id] error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to delete message." },
      { status: 500 }
    );
  }
}
