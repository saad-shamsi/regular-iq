"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, UtensilsCrossed, Truck, ShoppingBag, Stethoscope, HardHat, Building, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { BusinessType } from "@/types";

const businessTypes: { type: BusinessType; label: string; description: string; icon: React.ElementType }[] = [
  { type: "restaurant", label: "Restaurant / Café", description: "Dine-in restaurants, cafés, bars, and catering businesses", icon: UtensilsCrossed },
  { type: "food_truck", label: "Food Truck", description: "Mobile food vendors and food cart operations", icon: Truck },
  { type: "retail", label: "Retail Store", description: "Grocery, convenience, and specialty food retail", icon: ShoppingBag },
  { type: "clinic", label: "Medical / Dental Clinic", description: "Healthcare practices and medical offices", icon: Stethoscope },
  { type: "construction", label: "Construction Firm", description: "General contractors and construction companies", icon: HardHat },
  { type: "other", label: "Other", description: "Other types of small businesses", icon: Building },
];

export default function BusinessTypeSelector() {
  const router = useRouter();
  const [selected, setSelected] = useState<BusinessType | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleContinue = async () => {
    if (!selected) return;
    setIsLoading(true);
    
    try {
      const res = await fetch("/api/business/onboarding", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        // Step 1 points onboardingStep to 2
        body: JSON.stringify({ step: 2, businessType: selected }),
      });

      const data = await res.json();
      if (data.success) {
        router.push("/onboarding/step-2");
      } else {
        toast.error(data.error || "Failed to save business type");
      }
    } catch (err) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="grid sm:grid-cols-2 gap-4">
        {businessTypes.map((bt) => (
          <Card
            key={bt.type}
            className={`p-5 cursor-pointer transition-all duration-200 hover:shadow-md ${
              selected === bt.type
                ? "border-2 border-brand-600 bg-brand-50/50 shadow-md"
                : "border-gray-200 hover:border-gray-300"
            }`}
            onClick={() => setSelected(bt.type)}
            role="button"
            aria-pressed={selected === bt.type}
            tabIndex={0}
            id={`business-type-${bt.type}`}
          >
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                selected === bt.type ? "bg-brand-100" : "bg-gray-100"
              }`}>
                <bt.icon className={`w-6 h-6 ${selected === bt.type ? "text-brand-600" : "text-gray-500"}`} />
              </div>
              <div>
                <h3 className={`font-semibold ${selected === bt.type ? "text-brand-700" : "text-gray-900"}`}>
                  {bt.label}
                </h3>
                <p className="text-sm text-gray-500 mt-0.5">{bt.description}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
      <div className="mt-8 flex justify-end">
        <Button
          onClick={handleContinue}
          disabled={!selected || isLoading}
          className="bg-brand-600 hover:bg-brand-700 text-white px-8 h-11"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <>
              Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
