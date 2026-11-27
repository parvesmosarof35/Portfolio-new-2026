import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { ensureSeeded } from "@/lib/seedData";
import { signAuthToken } from "@/lib/auth";
import User from "@/models/User";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();
    const rawIdentifier = String(body?.username || body?.email || "")
      .trim()
      .toLowerCase();
    const password = String(body?.password || "").trim();

    if (!rawIdentifier || !password) {
      return NextResponse.json(
        { success: false, message: "Username and password are required." },
        { status: 400 }
      );
    }

    await connectDB();
    await ensureSeeded();

    const user = await User.findOne({
      $or: [{ username: rawIdentifier }, { email: rawIdentifier }],
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Invalid username or password." },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, message: "Invalid username or password." },
        { status: 401 }
      );
    }

    const token = signAuthToken({
      id: String(user._id),
      username: user.username,
      email: user.email || user.username,
      role: user.role || "super_admin",
    });

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: String(user._id),
        username: user.username,
        email: user.email || user.username,
        role: user.role || "super_admin",
      },
    });
  } catch (error) {
    console.error("POST /api/auth/login error:", error);
    return NextResponse.json(
      { success: false, message: "Authentication service error." },
      { status: 500 }
    );
  }
}
