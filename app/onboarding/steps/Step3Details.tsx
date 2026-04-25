"use client";

import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

interface Step3Props {
  formData: {
    employeeCount: string;
    servesAlcohol: boolean;
    hasDelivery: boolean;
    hasDineIn: boolean;
  };
  updateFormData: (data: Partial<Step3Props["formData"]>) => void;
}

export default function Step3Details({ formData, updateFormData }: Step3Props) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="employeeCount">Number of Employees</Label>
        <select
          id="employeeCount"
          value={formData.employeeCount}
          onChange={(e) => updateFormData({ employeeCount: e.target.value })}
          className="flex h-11 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
        >
          <option value="1_5">1-5 employees</option>
          <option value="6_20">6-20 employees</option>
          <option value="21_50">21-50 employees</option>
          <option value="50_plus">50+ employees</option>
        </select>
      </div>
      <div className="space-y-3 pt-2">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="servesAlcohol"
            checked={formData.servesAlcohol}
            onCheckedChange={(checked) => updateFormData({ servesAlcohol: checked === true })}
          />
          <Label htmlFor="servesAlcohol" className="cursor-pointer">
            Serves alcohol
          </Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="hasDelivery"
            checked={formData.hasDelivery}
            onCheckedChange={(checked) => updateFormData({ hasDelivery: checked === true })}
          />
          <Label htmlFor="hasDelivery" className="cursor-pointer">
            Offers delivery
          </Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="hasDineIn"
            checked={formData.hasDineIn}
            onCheckedChange={(checked) => updateFormData({ hasDineIn: checked === true })}
          />
          <Label htmlFor="hasDineIn" className="cursor-pointer">
            Dine‑in available
          </Label>
        </div>
      </div>
    </div>
  );
}