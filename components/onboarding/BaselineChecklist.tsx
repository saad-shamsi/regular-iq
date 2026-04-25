"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle, HelpCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

type Status = "have" | "dont_have" | "not_sure";

const sampleRegulations = [
  { id: "1", name: "Business Operating Licence", category: "licence", description: "General business licence from city/county" },
  { id: "2", name: "Food Service Permit", category: "food_safety", description: "Health department food establishment permit" },
  { id: "3", name: "Food Handler Certificates", category: "food_safety", description: "Staff food safety training certificates" },
  { id: "4", name: "Fire Safety Inspection", category: "fire", description: "Annual fire department inspection certificate" },
  { id: "5", name: "Health Inspection Certificate", category: "health_safety", description: "Department of health inspection passed" },
  { id: "6", name: "Workers Compensation Insurance", category: "labour", description: "State-mandated workers comp coverage" },
  { id: "7", name: "Sales Tax Permit", category: "tax", description: "State sales and use tax registration" },
  { id: "8", name: "Employer Identification Number (EIN)", category: "tax", description: "Federal tax ID for your business" },
  { id: "9", name: "Building Occupancy Permit", category: "licence", description: "Certificate of occupancy for your premises" },
  { id: "10", name: "Signage Permit", category: "licence", description: "Permit for exterior business signage" },
];

export default function BaselineChecklist() {
  const router = useRouter();
  const [responses, setResponses] = useState<Record<string, Status>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleContinue = async () => {
    setIsLoading(true);

    try {
      const res = await fetch("/api/business/onboarding", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: 5, complianceScore: score }),
      });

      const data = await res.json();
      if (data.success) {
        router.push("/onboarding/step-5");
      } else {
        toast.error(data.error || "Failed to save checklist");
      }
    } catch (err) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const setStatus = (id: string, status: Status) => {
    setResponses((prev) => ({ ...prev, [id]: status }));
  };

  const answered = Object.keys(responses).length;
  const haveCount = Object.values(responses).filter((v) => v === "have").length;
  const score = answered > 0 ? Math.round((haveCount / sampleRegulations.length) * 100) : 0;

  const statusButtons: { status: Status; icon: React.ElementType; label: string; activeClass: string }[] = [
    { status: "have", icon: CheckCircle2, label: "Have it", activeClass: "bg-success-50 text-success-700 border-success-500" },
    { status: "dont_have", icon: XCircle, label: "Don't have", activeClass: "bg-danger-50 text-danger-700 border-danger-500" },
    { status: "not_sure", icon: HelpCircle, label: "Not sure", activeClass: "bg-warning-50 text-warning-700 border-warning-500" },
  ];

  return (
    <div>
      {/* Score Preview */}
      <Card className="border-gray-200 shadow-sm mb-6">
        <CardContent className="p-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Initial compliance score</p>
            <p className="text-2xl font-bold text-gray-900">{score}%</p>
          </div>
          <div className="text-sm text-gray-500">
            {answered} of {sampleRegulations.length} answered
          </div>
        </CardContent>
      </Card>

      {/* Regulation List */}
      <div className="space-y-3">
        {sampleRegulations.map((reg) => (
          <Card key={reg.id} className="border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <h3 className="font-medium text-gray-900 text-sm">{reg.name}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{reg.description}</p>
                </div>
                <Badge variant="secondary" className="text-xs flex-shrink-0">{reg.category.replace("_", " ")}</Badge>
              </div>
              <div className="flex gap-2">
                {statusButtons.map((btn) => (
                  <button
                    key={btn.status}
                    onClick={() => setStatus(reg.id, btn.status)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                      responses[reg.id] === btn.status
                        ? btn.activeClass
                        : "border-gray-200 text-gray-500 hover:bg-gray-50"
                    }`}
                  >
                    <btn.icon className="w-3.5 h-3.5" />
                    {btn.label}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-between mt-8">
        <Button variant="outline" onClick={() => router.push("/onboarding/step-3")} className="h-11">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        <Button
          onClick={handleContinue}
          disabled={isLoading}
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
    </div>
  );
}
