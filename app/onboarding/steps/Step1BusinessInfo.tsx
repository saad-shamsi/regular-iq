"use client";

import { OnboardingFormData } from "../page";
import { restaurantSubtypes } from "@/lib/dataset/restaurant-subtypes";

interface Props {
  formData: OnboardingFormData;
  updateFormData: (data: Partial<OnboardingFormData>) => void;
}

export default function Step1BusinessInfo({ formData, updateFormData }: Props) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-white">Let's start with the basics</h2>
        <p className="text-slate-400">What is the name of your business and what kind of restaurant is it?</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="businessName" className="block text-sm font-medium text-slate-300">
            Business Name
          </label>
          <input
            id="businessName"
            type="text"
            value={formData.businessName}
            onChange={(e) => updateFormData({ businessName: e.target.value })}
            placeholder="e.g., Taco Fiesta"
            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
            required
          />
        </div>

        <div className="space-y-3 pt-2">
          <label className="block text-sm font-medium text-slate-300">
            Restaurant Category
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {restaurantSubtypes.slice(0, 15).map((type) => {
              const isSelected = formData.restaurantSubtype === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => updateFormData({ restaurantSubtype: type })}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    isSelected
                      ? "bg-brand-600/20 border-brand-500 text-white shadow-inner shadow-brand-500/20"
                      : "bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200"
                  }`}
                >
                  <span className="block text-sm font-medium line-clamp-2">{type}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-2">
            <select
              value={
                restaurantSubtypes.slice(0, 15).includes(formData.restaurantSubtype)
                  ? ""
                  : formData.restaurantSubtype
              }
              onChange={(e) => {
                if (e.target.value) updateFormData({ restaurantSubtype: e.target.value });
              }}
              className={`w-full bg-slate-900/50 border ${
                !restaurantSubtypes.slice(0, 15).includes(formData.restaurantSubtype) && formData.restaurantSubtype
                  ? "border-brand-500 text-white ring-1 ring-brand-500/50"
                  : "border-slate-700 text-slate-400"
              } rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all`}
            >
              <option value="">Other types...</option>
              {restaurantSubtypes.slice(15).map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}