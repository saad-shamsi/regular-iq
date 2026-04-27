"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Shield, Loader2, ChevronRight, ChevronLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import Step1BusinessInfo from "./steps/Step1BusinessInfo";
import Step2Location from "./steps/Step2Location";
import Step3Operations from "./steps/Step3Operations";
import Step4ExistingDocs from "./steps/Step4ExistingDocs";
import Step5AlertPreferences from "./steps/Step5AlertPreferences";

const TOTAL_STEPS = 5;
const STORAGE_KEY = "riq_onboarding_v3";

export type OnboardingFormData = {
  // Step 1
  businessName: string;
  restaurantSubtype: string;
  // Step 2
  address: string;
  city: string;
  state: string;
  postalCode: string;
  phoneNumber: string;
  branches: { name: string; address: string; city: string; state: string; postalCode: string }[];
  // Step 3
  employeeCount: string;
  servesAlcohol: boolean;
  hasDelivery: boolean;
  hasDineIn: boolean;
  hasCatering: boolean;
  hasOutdoorSeating: boolean;
  hasDriveThrough: boolean;
  hasUnder18Workers: boolean;
  is24Hours: boolean;
  seatingCapacity: number | null;
  // Step 4
  existingDocuments: string[];
  // Step 5
  alertChannel: "email" | "sms" | "both";
  alertDays: number[];
  alertEmail: string;
};

const INITIAL: OnboardingFormData = {
  businessName: "",
  restaurantSubtype: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  phoneNumber: "",
  branches: [],
  employeeCount: "1_5",
  servesAlcohol: false,
  hasDelivery: false,
  hasDineIn: true,
  hasCatering: false,
  hasOutdoorSeating: false,
  hasDriveThrough: false,
  hasUnder18Workers: false,
  is24Hours: false,
  seatingCapacity: null,
  existingDocuments: [],
  alertChannel: "email",
  alertDays: [90, 60, 30, 14, 7, 1],
  alertEmail: "",
};

const STEP_LABELS = [
  "Business Type",
  "Location",
  "Operations",
  "Documents",
  "Alerts",
];

const STEP_ICONS = ["🍽️", "📍", "⚙️", "📋", "🔔"];

function validateStep(step: number, data: OnboardingFormData): string | null {
  if (step === 1) {
    if (!data.businessName.trim() || data.businessName.trim().length < 2)
      return "Please enter a valid business name (at least 2 characters).";
    if (!data.restaurantSubtype)
      return "Please select your restaurant category.";
  }
  if (step === 2) {
    if (!data.state) return "Please select your state.";
    if (!data.address.trim()) return "Please enter your street address.";
    if (!data.city.trim()) return "Please enter your city.";
    if (!data.postalCode) return "Please verify your address to auto-fill the ZIP code.";
  }
  return null;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<OnboardingFormData>(INITIAL);
  const [animating, setAnimating] = useState(false);
  const [direction, setDirection] = useState<"forward" | "back">("forward");

  useEffect(() => {
    const initData = async () => {
      // Load from session storage
      try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          setFormData((prev) => ({ ...prev, ...parsed }));
        }
      } catch {}

      // Load from API
      try {
        const res = await fetch("/api/businesses");
        if (res.ok) {
          const { business } = await res.json();
          if (business?._id) {
            setFormData((prev) => ({
              ...prev,
              businessName: business.name || prev.businessName,
              restaurantSubtype: business.restaurantSubtype || prev.restaurantSubtype,
              address: business.address || prev.address,
              city: business.city || prev.city,
              state: business.state || prev.state,
              postalCode: business.postalCode || prev.postalCode,
              employeeCount: business.employeeCount || prev.employeeCount,
              servesAlcohol: business.servesAlcohol ?? prev.servesAlcohol,
              hasDelivery: business.hasDelivery ?? prev.hasDelivery,
              hasDineIn: business.hasDineIn ?? prev.hasDineIn,
            }));
          }
        }
      } catch {}

      // Load user email for alerts
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const { user } = await res.json();
          if (user?.email) {
            setFormData((prev) => ({ ...prev, alertEmail: user.email }));
          }
        }
      } catch {}
    };
    initData();
  }, []);

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
  }, [formData]);

  const update = (data: Partial<OnboardingFormData>) =>
    setFormData((prev) => ({ ...prev, ...data }));

  const goToStep = (newStep: number, dir: "forward" | "back") => {
    setDirection(dir);
    setAnimating(true);
    setTimeout(() => {
      setStep(newStep);
      setAnimating(false);
    }, 200);
  };

  const handleNext = () => {
    const error = validateStep(step, formData);
    if (error) {
      toast.error(error);
      return;
    }
    if (step < TOTAL_STEPS) goToStep(step + 1, "forward");
  };

  const handleBack = () => {
    if (step > 1) goToStep(step - 1, "back");
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
      const res = await fetch("/api/business/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          businessName: formData.businessName.trim(),
          businessType: "restaurant",
        }),
      });

      if (res.ok) {
        const data = await res.json();
        sessionStorage.removeItem(STORAGE_KEY);
        toast.success("Setup complete! Your personalised compliance dashboard is ready.");
        router.push("/dashboard");
      } else {
        const err = await res.json().catch(() => null);
        toast.error(err?.error || "Failed to save setup. Please try again.");
      }
    } catch {
      toast.error("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const progress = (step / TOTAL_STEPS) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-brand-900 to-slate-900 flex">
      {/* Left panel — product value prop */}
      <div className="hidden lg:flex lg:w-2/5 flex-col justify-between p-12 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-600/20 to-transparent" />
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-600/30">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">RegularIQ</span>
          </Link>
        </div>

        <div className="relative space-y-8">
          <div>
            <h1 className="text-4xl font-bold text-white leading-tight">
              Your compliance,<br />
              <span className="text-brand-400">handled automatically.</span>
            </h1>
            <p className="mt-4 text-slate-300 text-lg leading-relaxed">
              Answer 5 quick questions. We'll generate your complete compliance checklist — tailored to your restaurant type, state, and operations.
            </p>
          </div>

          {/* Step tracker (left side) */}
          <div className="space-y-3">
            {STEP_LABELS.map((label, i) => {
              const stepNum = i + 1;
              const isCompleted = step > stepNum;
              const isCurrent = step === stepNum;
              return (
                <div
                  key={i}
                  className={`flex items-center gap-4 rounded-xl px-4 py-3 transition-all duration-300 ${
                    isCurrent
                      ? "bg-white/10 border border-white/20"
                      : isCompleted
                      ? "opacity-70"
                      : "opacity-40"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 transition-all ${
                      isCompleted
                        ? "bg-brand-500 text-white"
                        : isCurrent
                        ? "bg-white text-brand-700"
                        : "bg-white/10 text-white/60"
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : STEP_ICONS[i]}
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${isCurrent ? "text-white" : "text-slate-400"}`}>
                      Step {stepNum}
                    </p>
                    <p className={`text-xs ${isCurrent ? "text-slate-200" : "text-slate-500"}`}>{label}</p>
                  </div>
                  {isCurrent && (
                    <ChevronRight className="w-4 h-4 text-brand-400 ml-auto" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative">
          <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-4">
            <div className="text-2xl">🔒</div>
            <div>
              <p className="text-sm font-medium text-white">256-bit encrypted</p>
              <p className="text-xs text-slate-400">Your data is never shared with third parties</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-3 p-6 border-b border-white/10">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">RegularIQ</span>
          </Link>
        </div>

        <div className="flex-1 flex flex-col justify-center p-6 lg:p-12 xl:p-16">
          {/* Progress bar */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-slate-400">
                Step {step} of {TOTAL_STEPS} — {STEP_LABELS[step - 1]}
              </span>
              <span className="text-sm font-semibold text-brand-400">{Math.round(progress)}%</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-500 to-brand-400 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Form card */}
          <div
            className={`bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 lg:p-8 shadow-2xl transition-all duration-200 ${
              animating
                ? direction === "forward"
                  ? "opacity-0 translate-x-4"
                  : "opacity-0 -translate-x-4"
                : "opacity-100 translate-x-0"
            }`}
          >
            {step === 1 && <Step1BusinessInfo formData={formData} updateFormData={update} />}
            {step === 2 && <Step2Location formData={formData} updateFormData={update} />}
            {step === 3 && <Step3Operations formData={formData} updateFormData={update} />}
            {step === 4 && <Step4ExistingDocs formData={formData} updateFormData={update} />}
            {step === 5 && <Step5AlertPreferences formData={formData} updateFormData={update} />}
          </div>

          {/* Navigation */}
          <div className="flex justify-between items-center mt-6 gap-4">
            <button
              onClick={handleBack}
              disabled={step === 1 || loading}
              className="flex items-center gap-2 px-5 py-3 rounded-xl border border-white/20 text-slate-300 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all font-medium"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            {step < TOTAL_STEPS ? (
              <button
                onClick={handleNext}
                disabled={loading}
                className="flex items-center gap-2 px-8 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold shadow-lg shadow-brand-600/30 hover:shadow-brand-500/40 transition-all disabled:opacity-50"
              >
                Continue
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleComplete}
                disabled={loading}
                className="flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-brand-600/30 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Setting up your dashboard...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Complete Setup
                  </>
                )}
              </button>
            )}
          </div>

          {/* Step dots (mobile) */}
          <div className="flex justify-center gap-2 mt-6 lg:hidden">
            {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
              <div
                key={i}
                className={`h-2 rounded-full transition-all ${
                  i + 1 === step ? "w-6 bg-brand-500" : i + 1 < step ? "w-2 bg-brand-700" : "w-2 bg-white/20"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}