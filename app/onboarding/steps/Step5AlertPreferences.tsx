"use client";

import { OnboardingFormData } from "../page";
import { Bell, Mail, MessageSquare } from "lucide-react";

interface Props {
  formData: OnboardingFormData;
  updateFormData: (data: Partial<OnboardingFormData>) => void;
}

export default function Step5AlertPreferences({ formData, updateFormData }: Props) {
  const toggleDay = (day: number) => {
    const current = formData.alertDays;
    if (current.includes(day)) {
      updateFormData({ alertDays: current.filter(d => d !== day).sort((a, b) => b - a) });
    } else {
      updateFormData({ alertDays: [...current, day].sort((a, b) => b - a) });
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-h-[60vh] overflow-y-auto pr-2 scrollbar-hide">
      <div className="space-y-2 sticky top-0 bg-slate-900/95 backdrop-blur z-10 pb-4">
        <h2 className="text-2xl font-bold text-white">Never miss a deadline</h2>
        <p className="text-slate-400">Configure how and when you want to be notified about upcoming expirations.</p>
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-medium text-slate-300">
          How should we contact you?
        </label>
        <div className="grid sm:grid-cols-2 gap-3">
          <button
            onClick={() => updateFormData({ alertChannel: "email" })}
            className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 ${
              formData.alertChannel === "email"
                ? "bg-brand-600/20 border-brand-500 shadow-inner shadow-brand-500/20"
                : "bg-slate-900/50 border-slate-700 hover:border-slate-500"
            }`}
          >
            <div className={`p-2 rounded-lg ${formData.alertChannel === "email" ? "bg-brand-500 text-white" : "bg-slate-800 text-slate-400"}`}>
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <p className={`font-medium ${formData.alertChannel === "email" ? "text-white" : "text-slate-300"}`}>Email Only</p>
              <p className="text-xs text-slate-500 mt-1">Official notices to your inbox</p>
            </div>
          </button>

          <button
            onClick={() => updateFormData({ alertChannel: "sms" })}
            disabled // Disabled per user request (SMS later)
            className="p-4 rounded-xl border border-slate-800 bg-slate-900/20 text-left opacity-50 cursor-not-allowed flex items-start gap-3 relative overflow-hidden"
          >
            <div className="absolute top-2 right-2 bg-slate-800 text-[10px] font-bold px-2 py-0.5 rounded text-slate-400">
              COMING SOON
            </div>
            <div className="p-2 rounded-lg bg-slate-800 text-slate-500">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <p className="font-medium text-slate-400">SMS / Text</p>
              <p className="text-xs text-slate-600 mt-1">Instant text alerts</p>
            </div>
          </button>
        </div>
      </div>

      {formData.alertChannel === "email" && (
        <div className="space-y-2 animate-fade-in">
          <label className="block text-sm font-medium text-slate-300">
            Alert Email Address
          </label>
          <input
            type="email"
            value={formData.alertEmail}
            onChange={(e) => updateFormData({ alertEmail: e.target.value })}
            placeholder="manager@restaurant.com"
            className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-brand-500"
          />
        </div>
      )}

      <div className="space-y-4 pt-2">
        <label className="block text-sm font-medium text-slate-300 flex items-center justify-between">
          <span>When should we warn you?</span>
          <span className="text-xs text-slate-500 font-normal">Days before expiry</span>
        </label>
        
        <div className="flex flex-wrap gap-2">
          {[90, 60, 30, 14, 7, 1].map((day) => {
            const isSelected = formData.alertDays.includes(day);
            return (
              <button
                key={day}
                onClick={() => toggleDay(day)}
                className={`w-14 h-14 rounded-xl border-2 flex flex-col items-center justify-center transition-all ${
                  isSelected
                    ? "bg-brand-600 border-brand-500 text-white shadow-lg shadow-brand-600/30"
                    : "bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200"
                }`}
              >
                <span className="text-lg font-bold leading-none">{day}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-gradient-to-r from-brand-900/30 to-indigo-900/30 border border-brand-500/20 flex gap-3">
        <Bell className="w-5 h-5 text-brand-400 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-slate-300 leading-relaxed">
          You'll receive an alert <strong className="text-white">90 days</strong> before a document expires, and subsequent reminders according to your schedule until you upload a renewal.
        </p>
      </div>
    </div>
  );
}
