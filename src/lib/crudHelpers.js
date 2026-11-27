import { revalidatePath, revalidateTag } from "next/cache";

export function safeRevalidate(tags = []) {
  try {
    for (const tag of tags) {
      if (tag) revalidateTag(tag, "max");
    }
    revalidatePath("/", "layout");
  } catch {
    // Revalidation can be a no-op outside Next.js request context
  }
}

export function stripImmutableFields(body = {}) {
  const { _id, id, createdAt, updatedAt, __v, ...rest } = body || {};
  return rest;
}
