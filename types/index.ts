// ============================================================
// RegularIQ — Shared TypeScript types and interfaces
// ============================================================

// --- User ---
export interface IUser {
  _id: string;
  email: string;
  fullName: string;
  role: "owner" | "manager" | "viewer" | "superadmin";
  status: "pending" | "active" | "suspended";
  emailVerified: string | null;
  image: string | null;
  createdAt: string;
  updatedAt: string;
}

// --- Business ---
export interface IAlertPreferences {
  emailEnabled: boolean;
  alertDays: number[];
}

export interface IBusiness {
  _id: string;
  ownerId: string;
  name: string;
  businessType: BusinessType;
  country: string;
  state: string;
  city: string;
  postalCode: string;
  employeeCount: EmployeeCount;
  servesAlcohol: boolean;
  hasDelivery: boolean;
  hasDineIn: boolean;
  employsMinors: boolean;
  is24Hours: boolean;
  logoPath: string | null;
  plan: Plan;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  complianceScore: number;
  alertPreferences: IAlertPreferences;
  onboardingCompleted: boolean;
  onboardingStep: number;
  createdAt: string;
  updatedAt: string;
}

export type BusinessType =
  | "restaurant"
  | "food_truck"
  | "retail"
  | "clinic"
  | "construction"
  | "other";

export type EmployeeCount = "1_5" | "6_20" | "21_50" | "50_plus";

export type Plan = "starter" | "business" | "professional";

// --- Business Location ---
export interface IBusinessLocation {
  _id: string;
  businessId: string;
  name: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

// --- Regulation ---
export type RegulationCategory =
  | "health_safety"
  | "licence"
  | "labour"
  | "fire"
  | "tax"
  | "food_safety"
  | "other";

export type JurisdictionLevel = "federal" | "state" | "local";

export interface IRegulation {
  _id: string;
  title: string;
  plainEnglishSummary: string;
  fullExplanation: string;
  category: RegulationCategory;
  jurisdictionLevel: JurisdictionLevel;
  jurisdictionState: string | null;
  jurisdictionCity: string | null;
  applicableBusinessTypes: string[];
  applicableConditions: Record<string, unknown>;
  typicalPenaltyMin: number | null;
  typicalPenaltyMax: number | null;
  renewalPeriodDays: number | null;
  sourceUrl: string;
  isActive: boolean;
  enrichedByAi: boolean;
  createdAt: string;
  updatedAt: string;
}

// --- Compliance Item ---
export type ComplianceStatus =
  | "active"
  | "expiring_soon"
  | "expired"
  | "missing"
  | "not_applicable"
  | "pending_upload";

export interface IBusinessComplianceItem {
  _id: string;
  businessId: string;
  locationId: string | null;
  regulationId: string;
  regulation?: IRegulation;
  status: ComplianceStatus;
  expiryDate: string | null;
  documentId: string | null;
  notes: string;
  lastVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// --- Document ---
export interface IDocument {
  _id: string;
  businessId: string;
  complianceItemId: string | null;
  filename: string;
  filePath: string;
  fileType: string;
  fileSizeBytes: number;
  expiryDate: string | null;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}

// --- Employee ---
export interface ICertification {
  _id: string;
  certificationName: string;
  expiryDate: string | null;
  documentId: string | null;
  status: "active" | "expiring_soon" | "expired" | "missing";
  createdAt: string;
  updatedAt: string;
}

export interface IEmployee {
  _id: string;
  businessId: string;
  name: string;
  email: string | null;
  roleTitle: string | null;
  certifications: ICertification[];
  createdAt: string;
  updatedAt: string;
}

// --- Alert ---
export interface IAlertSent {
  _id: string;
  businessId: string;
  complianceItemId: string | null;
  employeeId: string | null;
  certificationName: string | null;
  channel: "email";
  recipientEmail: string;
  daysBeforeExpiry: number;
  status: "sent" | "failed" | "retrying";
  resendMessageId: string | null;
  sentAt: string;
}

// --- Team Member ---
export interface ITeamMember {
  _id: string;
  businessId: string;
  userId: string;
  user?: IUser;
  role: "owner" | "manager" | "viewer";
  invitedAt: string;
  acceptedAt: string | null;
}

// --- API Key ---
export interface IApiKey {
  _id: string;
  businessId: string;
  keyHash: string;
  label: string;
  lastUsedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// --- Dashboard Stats ---
export interface DashboardStats {
  totalItems: number;
  completedItems: number;
  expiringWithin30Days: number;
  overdueItems: number;
}

// --- Onboarding State ---
export interface OnboardingState {
  businessType: BusinessType | null;
  country: string;
  state: string;
  city: string;
  postalCode: string;
  employeeCount: EmployeeCount | null;
  servesAlcohol: boolean;
  hasDelivery: boolean;
  hasDineIn: boolean;
  employsMinors: boolean;
  is24Hours: boolean;
  baselineResponses: Record<string, "have" | "dont_have" | "not_sure">;
  alertPreferences: IAlertPreferences;
}

// --- Navigation ---
export interface NavItem {
  label: string;
  href: string;
  icon: string;
  badge?: number;
}

// --- API Response ---
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// --- Pricing Plan ---
export interface PricingPlan {
  name: string;
  price: number;
  period: string;
  description: string;
  features: string[];
  limitations?: string[];
  cta: string;
  popular?: boolean;
  plan: Plan;
}
