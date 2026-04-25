"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Shield, Loader2 } from "lucide-react";
import Link from "next/link";
import Step1BusinessInfo from "./steps/Step1BusinessInfo";
import Step2Location from "./steps/Step2Location";
import Step3Details from "./steps/Step3Details";
import { toast } from "sonner";

const TOTAL_STEPS = 3;
const ONBOARDING_STORAGE_KEY = "onboardingFormData";

type OnboardingFormData = {
  businessName: string;
  businessType: string;
  restaurantSubtype: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  employeeCount: string;
  servesAlcohol: boolean;
  hasDelivery: boolean;
  hasDineIn: boolean;
};

const INITIAL_FORM_DATA: OnboardingFormData = {
  businessName: "",
  businessType: "restaurant",
  restaurantSubtype: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  employeeCount: "1_5",
  servesAlcohol: false,
  hasDelivery: false,
  hasDineIn: true,
};

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<OnboardingFormData>(INITIAL_FORM_DATA);

  // Load persisted form data and merge with API business data (if any)
  useEffect(() => {
    const initializeFormData = async () => {
      try {
        let persistedData: Partial<OnboardingFormData> = {};
        const raw = sessionStorage.getItem(ONBOARDING_STORAGE_KEY);
        if (raw) {
          try {
            persistedData = JSON.parse(raw);
          } catch {
            // ignore parse errors
          }
        }

        let apiData: Partial<OnboardingFormData> = {};
        const businessRes = await fetch("/api/businesses");
        if (businessRes.ok) {
          const payload = await businessRes.json();
          const business = payload.business || payload;
          if (business && business._id) {
            apiData = {
              businessName: business.name || "",
              businessType: business.businessType || "restaurant",
              restaurantSubtype: business.restaurantSubtype || "",
              address: business.address || "",
              city: business.city || "",
              state: business.state || "",
              postalCode: business.postalCode || "",
              employeeCount: business.employeeCount || "1_5",
              servesAlcohol: !!business.servesAlcohol,
              hasDelivery: !!business.hasDelivery,
              hasDineIn: business.hasDineIn !== undefined ? !!business.hasDineIn : true,
            };
          }
        }

        setFormData({
          ...INITIAL_FORM_DATA,
          ...apiData,
          ...persistedData,
        });
      } catch (error) {
        console.error("Failed to initialize form data:", error);
      }
    };

    initializeFormData();
  }, []);

  // Persist form data to sessionStorage on changes
  useEffect(() => {
    sessionStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(formData));
  }, [formData]);

  const updateFormData = (data: Partial<OnboardingFormData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };

  const handleNext = () => {
    if (step === 1) {
      if (!formData.businessName.trim()) {
        toast.error("Please enter your business name.");
        return;
      }
      if (!formData.restaurantSubtype) {
        toast.error("Please select a restaurant category.");
        return;
      }
    }
    if (step === 2) {
      if (!formData.state) {
        toast.error("Please select a state.");
        return;
      }
      if (!formData.postalCode) {
        toast.error("Please verify your address before continuing.");
        return;
      }
    }
    if (step < TOTAL_STEPS) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleComplete = async () => {
    // Final validation
    if (!formData.businessName.trim()) {
      toast.error("Please enter your business name.");
      return;
    }
    if (!formData.restaurantSubtype) {
      toast.error("Please select a restaurant category.");
      return;
    }
    if (!formData.address.trim() || !formData.city.trim() || !formData.state.trim() || !formData.postalCode.trim()) {
      toast.error("Please complete and verify your business location.");
      return;
    }

    setLoading(true);
    try {
      // Persist one last time before sending
      sessionStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(formData));

      const payload = {
        ...formData,
        businessName: formData.businessName.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        postalCode: formData.postalCode.trim(),
      };

      const saveRes = await fetch("/api/business/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (saveRes.ok) {
        sessionStorage.removeItem(ONBOARDING_STORAGE_KEY);
        toast.success("Business setup complete! Redirecting to dashboard...");
        router.push("/dashboard");
      } else {
        const err = await saveRes.json().catch(() => null);
        toast.error(err?.error || "Failed to save information. Please try again.");
      }
    } catch (error) {
      console.error("Onboarding completion error:", error);
      toast.error("Network error.");
    } finally {
      setLoading(false);
    }
  };

  const progress = (step / TOTAL_STEPS) * 100;

  return (
    <>
      <div className="mb-6 text-center">
        <Link href="/" className="inline-flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">RegularIQ</span>
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Tell us about your restaurant</h1>
        <p className="text-gray-600 mt-2">
          Step {step} of {TOTAL_STEPS}
        </p>
        <Progress value={progress} className="h-2 mt-4" />
      </div>

      <Card className="border-gray-200">
        <CardContent className="p-6">
          {step === 1 && <Step1BusinessInfo formData={formData} updateFormData={updateFormData} />}
          {step === 2 && <Step2Location formData={formData} updateFormData={updateFormData} />}
          {step === 3 && <Step3Details formData={formData} updateFormData={updateFormData} />}

          <div className="flex justify-between mt-8">
            <Button variant="outline" onClick={handleBack} disabled={step === 1 || loading}>
              Back
            </Button>
            {step < TOTAL_STEPS ? (
              <Button
                onClick={handleNext}
                disabled={
                  loading ||
                  (step === 1 && (!formData.businessName.trim() || !formData.restaurantSubtype)) ||
                  (step === 2 && (!formData.state || !formData.postalCode))
                }
              >
                Continue
              </Button>
            ) : (
              <Button onClick={handleComplete} disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Complete Setup
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );
}