"use client";

import { usePathname } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

const steps = [
  { number: 1, label: "Business Type" },
  { number: 2, label: "Location" },
  { number: 3, label: "Profile" },
  { number: 4, label: "Checklist" },
  { number: 5, label: "Alerts" },
];

export default function OnboardingProgress() {
  const pathname = usePathname();
  const currentStep = parseInt(pathname?.split("step-")[1] || "1");

  return (
    <div className="bg-white border-b border-gray-100 py-6">
      <div className="max-w-2xl mx-auto px-4">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                    step.number < currentStep
                      ? "bg-success-600 text-white"
                      : step.number === currentStep
                      ? "bg-brand-600 text-white shadow-lg shadow-brand-600/25"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  {step.number < currentStep ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    step.number
                  )}
                </div>
                <span
                  className={`mt-2 text-xs font-medium hidden sm:block ${
                    step.number <= currentStep ? "text-gray-900" : "text-gray-400"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`w-12 sm:w-20 lg:w-28 h-0.5 mx-2 ${
                    step.number < currentStep ? "bg-success-600" : "bg-gray-200"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        <div className="mt-3 text-center">
          <span className="text-sm text-gray-500">
            Step {currentStep} of 5
          </span>
        </div>
      </div>
    </div>
  );
}
