import mongoose, { Schema } from "mongoose";

const ExtractedDataSchema = new Schema(
  {
    businessName: {
      type: String,
      default: null,
    },

    documentNumber: {
      type: String,
      default: null,
    },

    issueDate: {
      type: Date,
      default: null,
    },

    expiryDate: {
      type: Date,
      default: null,
    },

    issuingAuthority: {
      type: String,
      default: null,
    },

    state: {
      type: String,
      default: null,
    },

    documentTypeDetected: {
      type: String,
      default: null,
    },

    confidence: {
      type: Number,
      default: 0,
      min: 0,
      max: 1,
    },
  },
  {
    _id: false,
  },
);

const DocumentSchema = new Schema(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    fileName: {
      type: String,
      required: true,
    },

    filePath: {
      type: String,
      required: true,
    },

    size: {
      type: Number,
      required: true,
    },

    mimeType: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "archived", "deleted"],
      default: "active",
      index: true,
    },

    uploadedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },

    expiryDate: {
      type: Date,
      default: null,
    },

    entityType: {
      type: String,
      enum: ["business", "employee", "vault"],
      required: true,
    },

    entityId: {
      type: String,
      required: true,
      index: true,
    },

    documentType: {
      type: String,
      default: null,
    },

    complianceItemId: {
      type: Schema.Types.ObjectId,
      ref: "BusinessComplianceItem",
      default: null,
      index: true,
    },

    documentCategory: {
      type: String,
      enum: [
        "licence",
        "permit",
        "certification",
        "tax",
        "insurance",
        "fire",
        "labour",
        "health_safety",
        "other",
      ],
      default: "other",
    },

    extractedText: {
      type: String,
      default: null,
    },

    extractedData: {
      type: ExtractedDataSchema,
      default: null,
    },

    validationStatus: {
      type: String,
      enum: ["pending", "validating", "valid", "invalid", "review_needed"],
      default: "pending",
      index: true,
    },

    validationMessage: {
      type: String,
      default: null,
    },

    aiValidated: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

DocumentSchema.index({ businessId: 1, complianceItemId: 1 });
DocumentSchema.index({ businessId: 1, uploadedAt: -1 });
DocumentSchema.index({ businessId: 1, status: 1 });

export default mongoose.models.Document ||
  mongoose.model("Document", DocumentSchema);
