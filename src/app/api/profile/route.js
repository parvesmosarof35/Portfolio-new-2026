import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { ensureSeeded } from "@/lib/seedData";
import { requireAdmin } from "@/lib/auth";
import { serializeDoc } from "@/lib/serialize";
import Profile from "@/models/Profile";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    await ensureSeeded();

    const profile = await Profile.findOne().lean();
    return NextResponse.json(serializeDoc(profile) || {});
  } catch (error) {
    console.error("GET /api/profile error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to fetch profile." },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  const { error } = requireAdmin(request);
  if (error) return error;

  try {
    const body = await request.json();
    await connectDB();
    await ensureSeeded();

    const { _id, id, createdAt, updatedAt, __v, ...updateFields } = body || {};

    let profile = await Profile.findOne();
    if (!profile) {
      profile = await Profile.create(updateFields);
    } else {
      Object.assign(profile, updateFields);
      await profile.save();
    }

    try {
      revalidateTag("profile", "max");
      revalidatePath("/", "layout");
    } catch {}

    return NextResponse.json(serializeDoc(profile));
  } catch (error) {
    console.error("PUT /api/profile error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to update profile." },
      { status: 500 }
    );
  }
}
