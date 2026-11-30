import mongoose from "mongoose";

const PageViewSchema = new mongoose.Schema(
  {
    path: { type: String, required: true },
    title: { type: String, default: "" },
    timeSpentSeconds: { type: Number, default: 0 },
    scrollDepth: { type: Number, default: 0 },
    visitedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ProductInteractionSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    name: { type: String, default: "" },
    slug: { type: String, default: "" },
    price: { type: Number, default: 0 },
    action: {
      type: String,
      enum: ["view", "cart", "inquiry"],
      default: "view",
    },
    interactedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const VisitorSessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    ipHash: { type: String, default: "", index: true },
    country: { type: String, default: "Unknown", index: true },
    countryCode: { type: String, default: "XX" },
    region: { type: String, default: "" },
    city: { type: String, default: "Unknown" },
    device: {
      type: {
        type: String,
        enum: ["mobile", "desktop", "tablet"],
        default: "desktop",
      },
      os: { type: String, default: "Unknown" },
      browser: { type: String, default: "Unknown" },
      screenResolution: { type: String, default: "" },
    },
    referrer: { type: String, default: "direct", index: true },
    landingPage: { type: String, default: "/" },
    pageViews: { type: [PageViewSchema], default: [] },
    productInteractions: { type: [ProductInteractionSchema], default: [] },
    firstSeenAt: { type: Date, default: Date.now },
    lastSeenAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export default mongoose.models.VisitorSession ||
  mongoose.model("VisitorSession", VisitorSessionSchema);
