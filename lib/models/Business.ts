import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IAlertPreferences {
  emailEnabled: boolean;
  smsEnabled: boolean;
  alertDays: number[];
}

export interface IBranch {
  name: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface IOnboardingData {
  existingDocuments: string[];
  alertChannel: 'email' | 'sms' | 'both';
}

export interface IBusiness extends Document {
  ownerId: mongoose.Types.ObjectId;
  name: string;
  businessType: 'restaurant';
  restaurantSubtype: string;
  country: string;
  state: string;
  city: string;
  postalCode: string;
  address: string;
  employeeCount: '1_5' | '6_20' | '21_50' | '50_plus';
  servesAlcohol: boolean;
  hasDelivery: boolean;
  hasDineIn: boolean;
  hasCatering: boolean;
  hasOutdoorSeating: boolean;
  hasDriveThrough: boolean;
  hasUnder18Workers: boolean;
  is24Hours: boolean;
  seatingCapacity: number | null;
  phoneNumber: string | null;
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
  onboardingData: IOnboardingData;
  // Multi-location support
  parentBusinessId: mongoose.Types.ObjectId | null; // null = HQ
  branches: IBranch[];
  isHQ: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AlertPreferencesSchema = new Schema<IAlertPreferences>({
  emailEnabled: { type: Boolean, default: true },
  smsEnabled: { type: Boolean, default: false },
  alertDays: { type: [Number], default: [90, 60, 30, 14, 7, 1] },
}, { _id: false });

const BranchSchema = new Schema<IBranch>({
  name: { type: String, required: true },
  address: { type: String, default: '' },
  city: { type: String, default: '' },
  state: { type: String, default: '' },
  postalCode: { type: String, default: '' },
}, { _id: true });

const OnboardingDataSchema = new Schema<IOnboardingData>({
  existingDocuments: { type: [String], default: [] },
  alertChannel: { type: String, enum: ['email', 'sms', 'both'], default: 'email' },
}, { _id: false });

const BusinessSchema = new Schema<IBusiness>({
  ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  businessType: { type: String, enum: ['restaurant'], default: 'restaurant', required: true },
  restaurantSubtype: { type: String, default: 'Full-Service Restaurant' },
  country: { type: String, default: 'US' },
  state: { type: String, default: '' },
  city: { type: String, default: '' },
  postalCode: { type: String, default: '' },
  address: { type: String, default: '' },
  employeeCount: { type: String, enum: ['1_5', '6_20', '21_50', '50_plus'], default: '1_5' },
  servesAlcohol: { type: Boolean, default: false },
  hasDelivery: { type: Boolean, default: false },
  hasDineIn: { type: Boolean, default: true },
  hasCatering: { type: Boolean, default: false },
  hasOutdoorSeating: { type: Boolean, default: false },
  hasDriveThrough: { type: Boolean, default: false },
  hasUnder18Workers: { type: Boolean, default: false },
  is24Hours: { type: Boolean, default: false },
  seatingCapacity: { type: Number, default: null },
  phoneNumber: { type: String, default: null },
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
  onboardingData: { type: OnboardingDataSchema, default: () => ({}) },
  parentBusinessId: { type: Schema.Types.ObjectId, ref: 'Business', default: null },
  branches: { type: [BranchSchema], default: [] },
  isHQ: { type: Boolean, default: true },
}, { timestamps: true });

// Branch limit by plan
BusinessSchema.virtual('maxBranches').get(function() {
  if (this.plan === 'starter') return 1;
  if (this.plan === 'business') return 5;
  return Infinity;
});

const Business: Model<IBusiness> = mongoose.models.Business || mongoose.model<IBusiness>('Business', BusinessSchema);
export default Business;