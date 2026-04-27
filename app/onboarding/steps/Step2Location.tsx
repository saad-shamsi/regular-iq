"use client";

import { useState } from "react";
import { OnboardingFormData } from "../page";
import { usStates } from "@/lib/us-states";
import { Loader2, MapPin, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Props {
  formData: OnboardingFormData;
  updateFormData: (data: Partial<OnboardingFormData>) => void;
}

export default function Step2Location({ formData, updateFormData }: Props) {
  const [searching, setSearching] = useState(false);

  const handleGeocode = async (type: "hq" | "branch", index: number = 0) => {
    let address = "";
    let city = "";
    let state = "";

    if (type === "hq") {
      address = formData.address;
      city = formData.city;
      state = formData.state;
    } else {
      const b = formData.branches[index];
      if (b) {
        address = b.address;
        city = b.city;
        state = b.state;
      }
    }

    if (!address || !city || !state) {
      toast.error("Please enter address, city, and state to verify.");
      return;
    }

    setSearching(true);
    try {
      const query = `${address}, ${city}, ${state}`;
      const res = await fetch(`/api/geocode?address=${encodeURIComponent(query)}`);
      const data = await res.json();

      if (data.result?.addressMatches?.length > 0) {
        const match = data.result.addressMatches[0];
        const comps = match.addressComponents || {};
        const zip = comps.zip || "";
        
        if (type === "hq") {
          updateFormData({ postalCode: zip });
        } else {
          const newBranches = [...formData.branches];
          newBranches[index].postalCode = zip;
          updateFormData({ branches: newBranches });
        }
        toast.success("Address verified successfully");
      } else {
        toast.error("Address not found. You can enter the ZIP manually.");
      }
    } catch (error) {
      toast.error("Verification failed. Please enter ZIP manually.");
    } finally {
      setSearching(false);
    }
  };

  const addBranch = () => {
    updateFormData({
      branches: [...formData.branches, { name: "", address: "", city: "", state: "", postalCode: "" }]
    });
  };

  const removeBranch = (idx: number) => {
    const newBranches = [...formData.branches];
    newBranches.splice(idx, 1);
    updateFormData({ branches: newBranches });
  };

  const updateBranch = (idx: number, field: string, value: string) => {
    const newBranches = [...formData.branches];
    newBranches[idx] = { ...newBranches[idx], [field]: value };
    updateFormData({ branches: newBranches });
  };

  return (
    <div className="space-y-6 animate-fade-in max-h-[60vh] overflow-y-auto pr-2 scrollbar-hide">
      <div className="space-y-2 sticky top-0 bg-slate-900/95 backdrop-blur z-10 pb-4">
        <h2 className="text-2xl font-bold text-white">Where are you located?</h2>
        <p className="text-slate-400">Compliance requirements vary dramatically by city and state.</p>
      </div>

      <div className="space-y-4">
        <div className="p-4 rounded-xl border border-brand-500/30 bg-brand-500/5 space-y-4">
          <h3 className="font-semibold text-brand-300 flex items-center gap-2">
            <MapPin className="w-4 h-4" /> Headquarters / Primary Location
          </h3>
          
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Street Address</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => updateFormData({ address: e.target.value })}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => updateFormData({ city: e.target.value })}
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">State</label>
                <select
                  value={formData.state}
                  onChange={(e) => updateFormData({ state: e.target.value })}
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="">Select state...</option>
                  {usStates.map((s) => (
                    <option key={s.code} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-3 items-end">
              <div className="flex-1">
                <label className="block text-xs font-medium text-slate-400 mb-1">ZIP Code</label>
                <input
                  type="text"
                  value={formData.postalCode}
                  onChange={(e) => updateFormData({ postalCode: e.target.value })}
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-500"
                />
              </div>
              <button
                type="button"
                onClick={() => handleGeocode("hq")}
                disabled={searching}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 rounded-lg text-sm font-medium transition-colors"
              >
                {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify & Auto-fill ZIP"}
              </button>
            </div>
          </div>
        </div>

        {formData.branches.length > 0 && (
          <div className="space-y-4 pt-4 border-t border-slate-800">
            <h3 className="font-semibold text-slate-300">Additional Branches</h3>
            {formData.branches.map((branch, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-slate-700 bg-slate-800/30 space-y-3 relative group">
                <button 
                  onClick={() => removeBranch(idx)}
                  className="absolute top-3 right-3 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Branch Name / ID</label>
                  <input
                    type="text"
                    value={branch.name}
                    onChange={(e) => updateBranch(idx, "name", e.target.value)}
                    placeholder="e.g. Downtown Location"
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-500 text-sm"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Street Address</label>
                  <input
                    type="text"
                    value={branch.address}
                    onChange={(e) => updateBranch(idx, "address", e.target.value)}
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-500 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">City</label>
                    <input
                      type="text"
                      value={branch.city}
                      onChange={(e) => updateBranch(idx, "city", e.target.value)}
                      className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-500 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">State</label>
                    <select
                      value={branch.state}
                      onChange={(e) => updateBranch(idx, "state", e.target.value)}
                      className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-500 text-sm"
                    >
                      <option value="">Select state...</option>
                      {usStates.map((s) => (
                        <option key={s.code} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex gap-3 items-end">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-slate-400 mb-1">ZIP Code</label>
                    <input
                      type="text"
                      value={branch.postalCode}
                      onChange={(e) => updateBranch(idx, "postalCode", e.target.value)}
                      className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-brand-500 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleGeocode("branch", idx)}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600 rounded-lg text-xs font-medium transition-colors"
                  >
                    Verify
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={addBranch}
          className="w-full py-3 border border-dashed border-slate-600 hover:border-brand-400 text-slate-400 hover:text-brand-300 rounded-xl flex items-center justify-center gap-2 transition-colors text-sm"
        >
          <Plus className="w-4 h-4" /> Add Another Branch
        </button>
      </div>
    </div>
  );
}