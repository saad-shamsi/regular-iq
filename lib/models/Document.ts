import mongoose, { Schema } from "mongoose";

const DocumentSchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true },
    name: { type: String, required: true },
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    size: { type: Number, required: true },
    mimeType: { type: String, required: true },
    status: { type: String, default: "active" },
    uploadedAt: { type: Date, default: Date.now },
    expiryDate: { type: Date, default: null },

    // ✅ new fields for unified vault
    entityType: { type: String, enum: ["business", "employee"], required: true },
    // Allow symbolic ids (e.g. "vault") and object ids as plain strings.
    entityId: { type: String, required: true },
    documentType: { type: String, default: null },
  },
  { timestamps: true }
);

export default mongoose.models.Document || mongoose.model("Document", DocumentSchema);