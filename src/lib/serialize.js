import mongoose from "mongoose";

export function serializeDoc(doc) {
  if (!doc) return null;
  const plain = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  const objectIdStr = plain._id ? String(plain._id) : undefined;
  const resolvedId = plain.id ? String(plain.id) : objectIdStr;

  return {
    ...plain,
    ...(objectIdStr ? { _id: objectIdStr } : {}),
    ...(resolvedId ? { id: resolvedId } : {}),
  };
}

export function serializeList(docs = []) {
  return docs.map(serializeDoc);
}

export function buildIdFilter(id) {
  if (mongoose.Types.ObjectId.isValid(id)) {
    return { $or: [{ _id: id }, { id: String(id) }] };
  }
  return { id: String(id) };
}
