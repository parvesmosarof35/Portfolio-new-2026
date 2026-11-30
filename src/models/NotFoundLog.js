import mongoose from "mongoose";

const NotFoundLogSchema = new mongoose.Schema(
  {
    path: { type: String, required: true, unique: true, index: true },
    hitCount: { type: Number, default: 1 },
    referrer: { type: String, default: "" },
    resolved: { type: Boolean, default: false, index: true },
    redirectUrl: { type: String, default: "" },
    lastHitAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export default mongoose.models.NotFoundLog ||
  mongoose.model("NotFoundLog", NotFoundLogSchema);
