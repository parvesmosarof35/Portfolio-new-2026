import mongoose from "mongoose";

const CrawlerLogSchema = new mongoose.Schema(
  {
    botName: { type: String, required: true, index: true },
    path: { type: String, required: true },
    userAgent: { type: String, default: "" },
    status: { type: Number, default: 200 },
    crawledAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export default mongoose.models.CrawlerLog ||
  mongoose.model("CrawlerLog", CrawlerLogSchema);
