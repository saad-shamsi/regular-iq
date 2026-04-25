import mongoose, { Schema } from "mongoose";

const BusinessComplianceItemSchema = new Schema({
  businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true },
  title: { type: String, required: true },
  description: { type: String },
  category: { type: String },
  jurisdiction: { type: String, enum: ["federal", "state", "local"] },
  status: {
    type: String,
    enum: ["pending", "active", "expiring_soon", "expired", "completed"],
    default: "pending",
  },
  documentId: { type: Schema.Types.ObjectId, ref: "Document", default: null },
  dueDate: { type: Date },
  completedAt: { type: Date },
}, { timestamps: true });

export default mongoose.models.BusinessComplianceItem ||
  mongoose.model("BusinessComplianceItem", BusinessComplianceItemSchema);