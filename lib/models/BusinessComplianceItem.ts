import mongoose, { Schema } from "mongoose";

const BusinessComplianceItemSchema = new Schema(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    category: {
      type: String,
      default: "other",
      index: true,
    },

    jurisdiction: {
      type: String,
      enum: ["federal", "state", "local"],
      default: "federal",
    },

    status: {
      type: String,
      enum: [
        "pending",
        "uploaded",
        "active",
        "expiring_soon",
        "expired",
        "completed",
        "self_reported",
      ],
      default: "pending",
      index: true,
    },

    documentId: {
      type: Schema.Types.ObjectId,
      ref: "Document",
      default: null,
      index: true,
    },

    dueDate: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    isMandatory: {
      type: Boolean,
      default: true,
    },

    isSelfReported: {
      type: Boolean,
      default: false,
    },

    renewalPeriod: {
      type: String,
      default: null,
    },

    guideUrl: {
      type: String,
      default: null,
    },

    guideCost: {
      type: String,
      default: null,
    },

    guideProcess: {
      type: String,
      default: null,
    },

    penaltyInfo: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

BusinessComplianceItemSchema.index({ businessId: 1, status: 1 });
BusinessComplianceItemSchema.index({ businessId: 1, updatedAt: -1 });

export default mongoose.models.BusinessComplianceItem ||
  mongoose.model("BusinessComplianceItem", BusinessComplianceItemSchema);
