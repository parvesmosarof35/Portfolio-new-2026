import mongoose from "mongoose";

const ServiceSchema = new mongoose.Schema(
  {
    id: { type: String, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    iconName: { type: String, default: "Code" },
    price: { type: String, default: "Custom Quote" },
  },
  { timestamps: true }
);

export default mongoose.models.Service || mongoose.model("Service", ServiceSchema);
