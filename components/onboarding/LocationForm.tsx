"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

const US_STATES = [
  "Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware","Florida","Georgia",
  "Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland",
  "Massachusetts","Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey",
  "New Mexico","New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina",
  "South Dakota","Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia","Wisconsin","Wyoming",
];

export default function LocationForm() {
  const router = useRouter();
  const [country] = useState("US");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const isValid = state && city && postalCode;

  const handleContinue = async () => {
    if (!isValid) return;
    setIsLoading(true);

    try {
      const res = await fetch("/api/business/onboarding", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: 3, country, state, city, postalCode }),
      });

      const data = await res.json();
      if (data.success) {
        router.push("/onboarding/step-3");
      } else {
        toast.error(data.error || "Failed to save location");
      }
    } catch (err) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="border-gray-200 shadow-sm">
      <CardContent className="p-6 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="location-country">Country</Label>
          <Select value={country} disabled>
            <SelectTrigger id="location-country" className="h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="US">🇺🇸 United States</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-gray-400">Currently available in the US only</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="location-state">State</Label>
          <Select value={state} onValueChange={setState}>
            <SelectTrigger id="location-state" className="h-11">
              <SelectValue placeholder="Select your state" />
            </SelectTrigger>
            <SelectContent>
              {US_STATES.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="location-city">City</Label>
          <Input
            id="location-city"
            placeholder="e.g., Los Angeles"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="h-11"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="location-zip">ZIP / Postal Code</Label>
          <Input
            id="location-zip"
            placeholder="e.g., 90001"
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
            className="h-11"
            maxLength={10}
          />
        </div>

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={() => router.push("/onboarding/step-1")} className="h-11">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
          <Button
            onClick={handleContinue}
            disabled={!isValid || isLoading}
            className="bg-brand-600 hover:bg-brand-700 text-white px-8 h-11"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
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
