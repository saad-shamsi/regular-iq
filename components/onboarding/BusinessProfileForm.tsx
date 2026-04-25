"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function BusinessProfileForm() {
  const router = useRouter();
  const [employeeCount, setEmployeeCount] = useState("");
  const [servesAlcohol, setServesAlcohol] = useState(false);
  const [hasDelivery, setHasDelivery] = useState(false);
  const [hasDineIn, setHasDineIn] = useState(false);
  const [employsMinors, setEmploysMinors] = useState(false);
  const [is24Hours, setIs24Hours] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleContinue = async () => {
    if (!employeeCount) return;
    setIsLoading(true);

    try {
      const res = await fetch("/api/business/onboarding", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: 4,
          employeeCount,
          servesAlcohol,
          hasDelivery,
          hasDineIn,
          employsMinors,
          is24Hours,
        }),
      });

      const data = await res.json();
      if (data.success) {
        router.push("/onboarding/step-4");
      } else {
        toast.error(data.error || "Failed to save profile");
      }
    } catch (err) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleOptions = [
    { id: "serves-alcohol", label: "Do you serve alcohol?", description: "Requires liquor licence and related compliance", value: servesAlcohol, onChange: setServesAlcohol },
    { id: "has-delivery", label: "Do you offer delivery?", description: "May require additional food transport permits", value: hasDelivery, onChange: setHasDelivery },
    { id: "has-dine-in", label: "Do you have dine-in seating?", description: "Requires occupancy permits and ADA compliance", value: hasDineIn, onChange: setHasDineIn },
    { id: "employs-minors", label: "Do you employ workers under 18?", description: "Subject to additional labour regulations", value: employsMinors, onChange: setEmploysMinors },
    { id: "is-24-hours", label: "Are you open 24 hours?", description: "May require additional security and staffing permits", value: is24Hours, onChange: setIs24Hours },
  ];

  return (
    <Card className="border-gray-200 shadow-sm">
      <CardContent className="p-6 space-y-6">
        <div className="space-y-2">
          <Label htmlFor="employee-count">Number of employees</Label>
          <Select value={employeeCount} onValueChange={setEmployeeCount}>
            <SelectTrigger id="employee-count" className="h-11">
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1_5">1–5 employees</SelectItem>
              <SelectItem value="6_20">6–20 employees</SelectItem>
              <SelectItem value="21_50">21–50 employees</SelectItem>
              <SelectItem value="50_plus">50+ employees</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4">
          {toggleOptions.map((option) => (
            <div
              key={option.id}
              className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <div>
                <Label htmlFor={option.id} className="font-medium cursor-pointer">
                  {option.label}
                </Label>
                <p className="text-xs text-gray-500 mt-0.5">{option.description}</p>
              </div>
              <Switch
                id={option.id}
                checked={option.value}
                onCheckedChange={option.onChange}
              />
            </div>
          ))}
        </div>

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={() => router.push("/onboarding/step-2")} className="h-11">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
          <Button
            onClick={handleContinue}
            disabled={!employeeCount || isLoading}
            className="bg-brand-600 hover:bg-brand-700 text-white px-8 h-11"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <>
                Continue <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
