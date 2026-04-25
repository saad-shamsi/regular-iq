import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IAlertPreferences {
  emailEnabled: boolean;
  alertDays: number[];
}

export interface IBusiness extends Document {
  ownerId: mongoose.Types.ObjectId;
  name: string;
  businessType: 'restaurant';
  restaurantSubtype: string;                          // ✅ new
  country: string;
  state: string;
  city: string;
  postalCode: string;
  address: string;
  employeeCount: '1_5' | '6_20' | '21_50' | '50_plus';
  servesAlcohol: boolean;
  hasDelivery: boolean;
  hasDineIn: boolean;
  is24Hours: boolean;
  logoPath: string | null;
  plan: 'starter' | 'business' | 'professional';
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  trialEndsAt: Date | null;
  complianceScore: number;
  alertPreferences: IAlertPreferences;
  companyAlertEmail: string | null;
  pendingCompanyEmail: string | null;
  pendingEmailOtpHash: string | null;
  pendingEmailOtpExpiry: Date | null;
  onboardingCompleted: boolean;
  onboardingStep: number;
  createdAt: Date;
  updatedAt: Date;
}

const AlertPreferencesSchema = new Schema<IAlertPreferences>({
  emailEnabled: { type: Boolean, default: true },
  alertDays: { type: [Number], default: [90, 60, 30, 14, 7, 1] },
}, { _id: false });

const BusinessSchema = new Schema<IBusiness>({
  ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  businessType: { type: String, enum: ['restaurant'], default: 'restaurant', required: true },
  restaurantSubtype: { type: String, default: 'Full-Service Restaurant' },   // ✅ new
  country: { type: String, default: 'US' },
  state: { type: String, default: '' },
  city: { type: String, default: '' },
  postalCode: { type: String, default: '' },
  address: { type: String, default: '' },
  employeeCount: { type: String, enum: ['1_5', '6_20', '21_50', '50_plus'], default: '1_5' },
  servesAlcohol: { type: Boolean, default: false },
  hasDelivery: { type: Boolean, default: false },
  hasDineIn: { type: Boolean, default: true },
  is24Hours: { type: Boolean, default: false },
  logoPath: { type: String, default: null },
  plan: { type: String, enum: ['starter', 'business', 'professional'], default: 'starter' },
  stripeCustomerId: { type: String, default: null },
  stripeSubscriptionId: { type: String, default: null },
  trialEndsAt: { type: Date, default: null },
  complianceScore: { type: Number, min: 0, max: 100, default: 0 },
  alertPreferences: { type: AlertPreferencesSchema, default: () => ({}) },
  companyAlertEmail: { type: String, default: null },
  pendingCompanyEmail: { type: String, default: null },
  pendingEmailOtpHash: { type: String, default: null },
  pendingEmailOtpExpiry: { type: Date, default: null },
  onboardingCompleted: { type: Boolean, default: false },
  onboardingStep: { type: Number, default: 1 },
}, { timestamps: true });

const Business: Model<IBusiness> = mongoose.models.Business || mongoose.model<IBusiness>('Business', BusinessSchema);
export default Business;