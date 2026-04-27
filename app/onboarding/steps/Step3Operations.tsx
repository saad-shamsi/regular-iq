"use client";

import { OnboardingFormData } from "../page";

interface Props {
  formData: OnboardingFormData;
  updateFormData: (data: Partial<OnboardingFormData>) => void;
}

export default function Step3Operations({ formData, updateFormData }: Props) {
  const toggleCard = (label: string, field: keyof OnboardingFormData, value: boolean, description: string) => (
    <button
      type="button"
      onClick={() => updateFormData({ [field]: !value })}
      className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 ${
        value
          ? "bg-brand-600/20 border-brand-500 shadow-inner shadow-brand-500/20"
          : "bg-slate-900/50 border-slate-700 hover:border-slate-500"
      }`}
    >
      <div className={`w-5 h-5 rounded border mt-0.5 flex items-center justify-center flex-shrink-0 transition-colors ${
        value ? "bg-brand-500 border-brand-500" : "border-slate-500"
      }`}>
        {value && <svg viewBox="0 0 14 14" fill="none" className="w-3.5 h-3.5 text-white"><path d="M3 7.5L5.5 10L11 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
      </div>
      <div>
        <p className={`font-medium ${value ? "text-white" : "text-slate-300"}`}>{label}</p>
        <p className="text-xs text-slate-500 mt-1">{description}</p>
      </div>
    </button>
  );

  return (
    <div className="space-y-6 animate-fade-in max-h-[60vh] overflow-y-auto pr-2 scrollbar-hide">
      <div className="space-y-2 sticky top-0 bg-slate-900/95 backdrop-blur z-10 pb-4">
        <h2 className="text-2xl font-bold text-white">How do you operate?</h2>
        <p className="text-slate-400">These details determine which specific permits and safety rules apply to you.</p>
      </div>

      <div className="space-y-6">
        <div className="space-y-3">
          <label className="block text-sm font-medium text-slate-300">
            Total Employee Count (All locations combined)
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: "1_5", label: "1 - 5 employees" },
              { id: "6_20", label: "6 - 20 employees" },
              { id: "21_50", label: "21 - 50 employees" },
              { id: "50_plus", label: "50+ employees" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateFormData({ employeeCount: opt.id })}
                className={`p-3 rounded-xl border text-center transition-all ${
                  formData.employeeCount === opt.id
                    ? "bg-brand-600/20 border-brand-500 text-white shadow-inner shadow-brand-500/20"
                    : "bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200"
                }`}
              >
                <span className="text-sm font-medium">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Select all that apply to your operations:
          </label>
          <div className="grid sm:grid-cols-2 gap-3">
            {toggleCard("Serves Alcohol", "servesAlcohol", formData.servesAlcohol, "Triggers liquor licensing and responsible beverage training requirements.")}
            {toggleCard("Dine-In Seating", "hasDineIn", formData.hasDineIn, "Triggers fire capacity rules and ADA compliance requirements.")}
            {toggleCard("Delivery Service", "hasDelivery", formData.hasDelivery, "Triggers commercial vehicle and food transport regulations.")}
            {toggleCard("Catering Services", "hasCatering", formData.hasCatering, "Triggers off-premise food safety permits.")}
            {toggleCard("Outdoor Seating", "hasOutdoorSeating", formData.hasOutdoorSeating, "Triggers city encroachment and patio permits.")}
            {toggleCard("Drive-Through", "hasDriveThrough", formData.hasDriveThrough, "Triggers specific local zoning and signage compliance.")}
            {toggleCard("Open 24 Hours", "is24Hours", formData.is24Hours, "Triggers late-night operational permits in some cities.")}
            {toggleCard("Under-18 Workers", "hasUnder18Workers", formData.hasUnder18Workers, "Triggers FLSA child labor compliance and state minor work permits.")}
          </div>
        </div>

        {formData.hasDineIn && (
          <div className="space-y-2 p-4 rounded-xl border border-slate-700 bg-slate-800/30 animate-fade-in">
            <label className="block text-sm font-medium text-slate-300">
              Maximum Seating Capacity
            </label>
            <p className="text-xs text-slate-500 mb-2">Used to calculate fire code and restroom requirements.</p>
            <input
              type="number"
              min="1"
              value={formData.seatingCapacity || ""}
              onChange={(e) => updateFormData({ seatingCapacity: parseInt(e.target.value) || null })}
              placeholder="e.g. 50"
              className="w-full max-w-xs bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-500"
            />
          </div>
        )}
      </div>
    </div>
  );
}
