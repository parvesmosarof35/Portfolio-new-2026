import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  uploadBufferToCloudinary,
  deleteCloudinaryByUrl,
} from "@/lib/cloudinary";

export const runtime = "nodejs";

export async function POST(request) {
  const { error } = requireAdmin(request);
  if (error) return error;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const oldFileUrl = formData.get("oldFileUrl");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { success: false, message: "No file provided for upload." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const isVideo = file.type?.startsWith("video/");
    const resourceType = isVideo ? "video" : "auto";

    const result = await uploadBufferToCloudinary(buffer, {
      folder: "portfolio",
      resourceType,
    });

    if (oldFileUrl && typeof oldFileUrl === "string") {
      await deleteCloudinaryByUrl(oldFileUrl);
    }

    return NextResponse.json({
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: result.resource_type,
    });
  } catch (err) {
    console.error("POST /api/upload error:", err);
    return NextResponse.json(
      {
        success: false,
        message: err?.message || "Failed to upload file to Cloudinary.",
      },
      { status: 500 }
    );
  }
}
