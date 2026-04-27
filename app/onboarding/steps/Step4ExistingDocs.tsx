"use client";

import { useState, useEffect } from "react";
import { OnboardingFormData } from "../page";
import { generateComplianceChecklist, BusinessProfile } from "@/lib/compliance-engine";
import { Loader2, Check } from "lucide-react";

interface Props {
  formData: OnboardingFormData;
  updateFormData: (data: Partial<OnboardingFormData>) => void;
}

export default function Step4ExistingDocs({ formData, updateFormData }: Props) {
  const [checklist, setChecklist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Generate the personalized checklist based on answers so far
    const profile: BusinessProfile = {
      restaurantSubtype: formData.restaurantSubtype,
      state: formData.state,
      city: formData.city,
      employeeCount: formData.employeeCount,
      servesAlcohol: formData.servesAlcohol,
      hasDelivery: formData.hasDelivery,
      hasDineIn: formData.hasDineIn,
      hasCatering: formData.hasCatering,
      hasOutdoorSeating: formData.hasOutdoorSeating,
      hasDriveThrough: formData.hasDriveThrough,
      hasUnder18Workers: formData.hasUnder18Workers,
      is24Hours: formData.is24Hours,
    };

    // Small delay to simulate processing and avoid UI jank during transition
    const timer = setTimeout(() => {
      const generated = generateComplianceChecklist(profile);
      setChecklist(generated);
      setLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [formData]);

  const toggleDoc = (key: string) => {
    const current = formData.existingDocuments;
    if (current.includes(key)) {
      updateFormData({ existingDocuments: current.filter((k) => k !== key) });
    } else {
      updateFormData({ existingDocuments: [...current, key] });
    }
  };

  const markAll = () => {
    if (formData.existingDocuments.length === checklist.length) {
      updateFormData({ existingDocuments: [] });
    } else {
      updateFormData({ existingDocuments: checklist.map(c => c.key) });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center space-y-4 animate-fade-in">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-brand-500/20 rounded-full"></div>
          <div className="w-16 h-16 border-4 border-brand-500 rounded-full border-t-transparent animate-spin absolute top-0 left-0"></div>
        </div>
        <p className="text-slate-300 font-medium">Analyzing your profile...</p>
        <p className="text-sm text-slate-500">Cross-referencing {formData.state} and Federal regulations</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in max-h-[60vh] overflow-y-auto pr-2 scrollbar-hide">
      <div className="space-y-2 sticky top-0 bg-slate-900/95 backdrop-blur z-10 pb-4 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-white">What do you already have?</h2>
          <p className="text-slate-400 mt-1">
            We found <span className="text-brand-400 font-bold">{checklist.length}</span> compliance requirements for a {formData.restaurantSubtype} in {formData.state}.
          </p>
        </div>
        <button 
          onClick={markAll}
          className="text-xs font-medium text-brand-400 hover:text-brand-300 px-3 py-1.5 rounded-lg border border-brand-500/30 bg-brand-500/10 transition-colors"
        >
          {formData.existingDocuments.length === checklist.length ? "Deselect All" : "Select All"}
        </button>
      </div>

      <div className="grid gap-3">
        {checklist.map((item) => {
          const isSelected = formData.existingDocuments.includes(item.key);
          return (
            <button
              key={item.key}
              onClick={() => toggleDoc(item.key)}
              className={`flex items-start gap-4 p-4 rounded-xl border text-left transition-all ${
                isSelected
                  ? "bg-success-500/10 border-success-500/50 shadow-inner shadow-success-500/10"
                  : "bg-slate-900/50 border-slate-700 hover:border-slate-500"
              }`}
            >
              <div className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                isSelected ? "bg-success-500 border-success-500" : "border-slate-600"
              }`}>
                {isSelected && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className={`font-semibold truncate ${isSelected ? "text-success-300" : "text-slate-200"}`}>
                    {item.title}
                  </h4>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    item.jurisdiction === "federal" ? "bg-blue-500/20 text-blue-300" :
                    item.jurisdiction === "state" ? "bg-purple-500/20 text-purple-300" :
                    "bg-orange-500/20 text-orange-300"
                  }`}>
                    {item.jurisdiction.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
      
      <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700">
        <p className="text-sm text-slate-400 text-center">
          Don't worry if you're missing items — your dashboard will help you get them.
        </p>
      </div>
    </div>
  );
}
