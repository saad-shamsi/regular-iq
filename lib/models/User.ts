import mongoose, { Document, Model, Schema } from "mongoose";

export interface IUser extends Document {
  email: string;
  fullName: string;
  passwordHash: string;
  role: "owner" | "manager" | "viewer" | "superadmin";
  status: "pending" | "active" | "suspended" | "invited";
  businessId?: mongoose.Types.ObjectId | null;
  phone?: string | null;
  personalAddress?: string | null;

  emailNotifications: boolean;
  smsNotifications: boolean;

  otpHash: string | null;
  otpExpiry: Date | null;
  otpAttempts: number;
  emailVerified: Date | null;
  image: string | null;
  createdAt: Date;
  updatedAt: Date;

  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  stripeCheckoutSessionId?: string | null;
  subscriptionPlan?: "starter" | "business" | "professional" | null;
  subscriptionStatus?: string | null;
  subscriptionActive?: boolean;
  subscriptionConfirmationEmailSentAt?: Date | null;
  trialEndsAt?: Date | null;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    fullName: {
      type: String,
      required: true,
    },

    passwordHash: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["owner", "manager", "viewer", "superadmin"],
      default: "owner",
      index: true,
    },

    status: {
      type: String,
      enum: ["pending", "active", "suspended", "invited"],
      default: "pending",
      index: true,
    },

    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Business",
      default: null,
      index: true,
    },

    phone: {
      type: String,
      default: null,
    },

    personalAddress: {
      type: String,
      default: null,
    },

    emailNotifications: {
      type: Boolean,
      default: true,
    },

    smsNotifications: {
      type: Boolean,
      default: false,
    },

    otpHash: {
      type: String,
      default: null,
    },

    otpExpiry: {
      type: Date,
      default: null,
    },

    otpAttempts: {
      type: Number,
      default: 0,
    },

    emailVerified: {
      type: Date,
      default: null,
    },

    image: {
      type: String,
      default: null,
    },

    stripeCustomerId: {
      type: String,
      default: null,
      index: true,
    },

    stripeSubscriptionId: {
      type: String,
      default: null,
      index: true,
    },

    stripeCheckoutSessionId: {
      type: String,
      default: null,
    },

    subscriptionPlan: {
      type: String,
      enum: ["starter", "business", "professional", null],
      default: null,
    },

    subscriptionStatus: {
      type: String,
      default: null,
    },

    subscriptionActive: {
      type: Boolean,
      default: false,
    },
    subscriptionConfirmationEmailSentAt: {
      type: Date,
      default: null,
    },
    trialEndsAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

UserSchema.index({ businessId: 1, status: 1 });
UserSchema.index({ businessId: 1, role: 1 });

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
