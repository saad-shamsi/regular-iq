"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Bell, Loader2, PartyPopper } from "lucide-react";
import { toast } from "sonner";

const alertDayOptions = [
  { value: 90, label: "90 days before" },
  { value: 60, label: "60 days before" },
  { value: 30, label: "30 days before" },
  { value: 14, label: "14 days before" },
  { value: 7, label: "7 days before" },
  { value: 1, label: "1 day before" },
];

export default function AlertPreferencesForm() {
  const router = useRouter();
  const [email, setEmail] = useState("user@example.com");
  const [alertDays, setAlertDays] = useState<number[]>([90, 60, 30, 14, 7, 1]);
  const [isLoading, setIsLoading] = useState(false);

  const toggleDay = (day: number) => {
    setAlertDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => b - a)
    );
  };

  const handleComplete = async () => {
    setIsLoading(true);

    try {
      const res = await fetch("/api/business/onboarding", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: "complete",
          alertPreferences: {
            emailEnabled: true,
            alertDays,
          },
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Setup complete! Welcome to RegularIQ.");
        router.push("/dashboard");
      } else {
        toast.error(data.error || "Failed to complete setup");
      }
    } catch (err) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="border-gray-200 shadow-sm">
      <CardContent className="p-6 space-y-6">
        <div className="flex items-center gap-3 p-4 bg-brand-50 rounded-lg">
          <Bell className="w-5 h-5 text-brand-600" />
          <p className="text-sm text-brand-700">
            We&apos;ll send email alerts before your compliance deadlines expire.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="alert-email">Alert email address</Label>
          <Input
            id="alert-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11"
            placeholder="you@example.com"
          />
          <p className="text-xs text-gray-400">
            All alerts will be sent to this email address
          </p>
        </div>

        <div className="space-y-3">
          <Label>Send alerts at these intervals</Label>
          <div className="grid grid-cols-2 gap-3">
            {alertDayOptions.map((option) => (
              <div
                key={option.value}
                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                  alertDays.includes(option.value)
                    ? "border-brand-200 bg-brand-50/50"
                    : "border-gray-200 hover:bg-gray-50"
                }`}
                onClick={() => toggleDay(option.value)}
              >
                <Checkbox
                  id={`alert-day-${option.value}`}
                  checked={alertDays.includes(option.value)}
                  onCheckedChange={() => toggleDay(option.value)}
                />
                <Label htmlFor={`alert-day-${option.value}`} className="text-sm cursor-pointer">
                  {option.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-between pt-4">
          <Button variant="outline" onClick={() => router.push("/onboarding/step-4")} className="h-11">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
          <Button
            onClick={handleComplete}
            disabled={isLoading || alertDays.length === 0}
            className="bg-brand-600 hover:bg-brand-700 text-white px-8 h-11"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Setting up...
              </>
            ) : (
              <>
                Complete Setup <PartyPopper className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
