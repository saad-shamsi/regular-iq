"use client";

import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { usStates } from "@/lib/us-states";

interface Step2Props {
  formData: {
    address: string;
    city: string;
    state: string;
    postalCode: string;
  };
  updateFormData: (data: Partial<Step2Props["formData"]>) => void;
}

export default function Step2Location({ formData, updateFormData }: Step2Props) {
  const [searching, setSearching] = useState(false);

  const normalizeStateToFullName = (value: string) => {
    const v = (value || "").trim();
    if (!v) return "";

    const byName = usStates.find((s) => s.name.toLowerCase() === v.toLowerCase());
    if (byName) return byName.name;

    const byCode = usStates.find((s) => s.code.toLowerCase() === v.toLowerCase());
    if (byCode) return byCode.name;

    return v;
  };

  useEffect(() => {
    const normalized = normalizeStateToFullName(formData.state);
    if (normalized && normalized !== formData.state) {
      updateFormData({ state: normalized });
    }
  }, [formData.state, updateFormData]);

  const handleGeocode = async () => {
    if (!formData.address || !formData.city || !formData.state) {
      toast.error("Please enter address, city, and state");
      return;
    }

    setSearching(true);
    try {
      console.log("[Step2Location] geocode request", {
        address: formData.address,
        city: formData.city,
        state: formData.state,
      });
      const query = `${formData.address}, ${formData.city}, ${formData.state}`;
      const res = await fetch(`/api/geocode?address=${encodeURIComponent(query)}`);
      const data = await res.json();

      if (data.result?.addressMatches?.length > 0) {
        const match = data.result.addressMatches[0];
        const addressComponents = match.addressComponents || {};
        const normalizedState = normalizeStateToFullName(addressComponents.state || formData.state);
        console.log("[Step2Location] geocode match", {
          matchedAddress: match.matchedAddress,
          city: addressComponents.city,
          rawState: addressComponents.state,
          normalizedState,
          zip: addressComponents.zip,
        });
        updateFormData({
          address: match.matchedAddress?.split(",")[0] || formData.address,
          city: addressComponents.city || formData.city,
          state: normalizedState,
          postalCode: addressComponents.zip || "",
        });
        toast.success("Address verified");
      } else {
        console.warn("[Step2Location] geocode no matches", data);
        toast.error("Address not found. Please check and try again.");
      }
    } catch (error) {
      console.error("[Step2Location] geocode error", error);
      toast.error("Geocoding failed. You may continue manually.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="address">Street Address</Label>
        <Input
          id="address"
          value={formData.address}
          onChange={(e) => updateFormData({ address: e.target.value })}
          placeholder="123 Main St"
          className="h-11"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            value={formData.city}
            onChange={(e) => updateFormData({ city: e.target.value })}
            placeholder="Los Angeles"
            className="h-11"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="state">State</Label>
          <select
            id="state"
            value={normalizeStateToFullName(formData.state)}
            onChange={(e) => updateFormData({ state: normalizeStateToFullName(e.target.value) })}
            className="flex h-11 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600"
          >
            <option value="">Select state</option>
            {usStates.map((s) => (
              <option key={s.code} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="postalCode">ZIP Code</Label>
        <Input
          id="postalCode"
          value={formData.postalCode}
          onChange={(e) =>
            updateFormData({
              postalCode: e.target.value.replace(/[^0-9-]/g, "").slice(0, 10),
            })
          }
          placeholder="90001"
          className="h-11"
        />
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={handleGeocode}
        disabled={searching}
        className="w-full"
      >
        {searching ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <Search className="w-4 h-4 mr-2" />
        )}
        Verify Address
      </Button>
      <p className="text-xs text-gray-500">
        Click "Verify Address" to automatically fill ZIP code using US Census data.
      </p>
    </div>
  );
}