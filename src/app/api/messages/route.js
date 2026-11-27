import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { serializeDoc, serializeList } from "@/lib/serialize";
import { dispatchContactNotifications } from "@/lib/notifications";
import Message from "@/models/Message";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const { error } = requireAdmin(request);
  if (error) return error;

  try {
    await connectDB();
    const messages = await Message.find().sort({ date: -1, createdAt: -1 }).lean();
    return NextResponse.json(serializeList(messages));
  } catch (error) {
    console.error("GET /api/messages error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to fetch messages." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim();
    const subject = String(body?.subject || "").trim();
    const message = String(body?.message || "").trim();

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { success: false, message: "Name, email, subject, and message are required." },
        { status: 400 }
      );
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    await connectDB();
    const created = await Message.create({
      name,
      email,
      subject,
      message,
      read: false,
      date: new Date(),
    });

    // Fire email & WhatsApp notifications without blocking user response on slow external relays
    const notifications = await dispatchContactNotifications({
      name,
      email,
      subject,
      message,
    });

    return NextResponse.json(
      {
        ...serializeDoc(created),
        notifications,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/messages error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to send message." },
      { status: 500 }
    );
  }
}
