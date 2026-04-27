import mongoose, { Schema } from "mongoose";

const NotificationLogSchema = new Schema(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    complianceItemId: {
      type: Schema.Types.ObjectId,
      ref: "BusinessComplianceItem",
      required: true,
      index: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    alertType: {
      type: String,
      enum: ["expiry"],
      default: "expiry",
      index: true,
    },

    channel: {
      type: String,
      enum: ["email", "sms"],
      required: true,
      index: true,
    },

    intervalDays: {
      type: Number,
      enum: [90, 30, 7, 1],
      required: true,
      index: true,
    },

    dueDate: {
      type: Date,
      required: true,
    },

    dueDateKey: {
      type: String,
      required: true,
      index: true,
    },

    recipient: {
      type: String,
      required: true,
    },

    subject: {
      type: String,
      default: null,
    },

    status: {
      type: String,
      enum: ["pending", "sent", "failed"],
      default: "pending",
      index: true,
    },

    providerMessageId: {
      type: String,
      default: null,
    },

    errorMessage: {
      type: String,
      default: null,
    },

    sentAt: {
      type: Date,
      default: null,
    },

    metadata: {
      businessName: { type: String, default: null },
      itemTitle: { type: String, default: null },
      daysRemaining: { type: Number, default: null },
    },
  },
  {
    timestamps: true,
  },
);

NotificationLogSchema.index(
  {
    alertType: 1,
    businessId: 1,
    complianceItemId: 1,
    userId: 1,
    channel: 1,
    intervalDays: 1,
    dueDateKey: 1,
  },
  {
    unique: true,
    name: "unique_expiry_alert_per_user_channel_interval_due_date",
  },
);

NotificationLogSchema.index({ status: 1, createdAt: -1 });
NotificationLogSchema.index({ businessId: 1, createdAt: -1 });

export default mongoose.models.NotificationLog ||
  mongoose.model("NotificationLog", NotificationLogSchema);
