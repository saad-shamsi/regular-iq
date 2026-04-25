"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { restaurantSubtypes } from "@/lib/dataset/restaurant-subtypes";

interface Step1Props {
  formData: {
    businessName: string;
    businessType: string;
    restaurantSubtype: string;
  };
  updateFormData: (data: Partial<Step1Props["formData"]>) => void;
}

export default function Step1BusinessInfo({ formData, updateFormData }: Step1Props) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="businessName">Business Name</Label>
        <Input
          id="businessName"
          value={formData.businessName}
          onChange={(e) => updateFormData({ businessName: e.target.value })}
          placeholder="e.g., Taco Fiesta"
          required
          className="h-11"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="businessType">Business Type</Label>
        <Input
          id="businessType"
          value="Restaurant"
          disabled
          className="h-11 bg-gray-100 text-gray-700 cursor-not-allowed"
        />
        <p className="text-xs text-gray-500">Currently supporting restaurants only.</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="restaurantSubtype">Restaurant Category</Label>
        <select
          id="restaurantSubtype"
          value={formData.restaurantSubtype}
          onChange={(e) => updateFormData({ restaurantSubtype: e.target.value })}
          className="flex h-11 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
          required
        >
          <option value="">Select restaurant type</option>
          {restaurantSubtypes.map((subtype) => (
            <option key={subtype} value={subtype}>
              {subtype}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}