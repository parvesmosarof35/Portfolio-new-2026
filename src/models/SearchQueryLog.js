import mongoose from "mongoose";

const SearchQueryLogSchema = new mongoose.Schema(
  {
    query: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    hitCount: { type: Number, default: 1 },
    matchedResultsCount: { type: Number, default: 0 },
    lastSearchedAt: { type: Date, default: Date.now, index: true },
    zeroResult: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export default mongoose.models.SearchQueryLog ||
  mongoose.model("SearchQueryLog", SearchQueryLogSchema);
