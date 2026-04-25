"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, Zap, CheckCircle2 } from "lucide-react";

export default function ExpiryCheckButton() {
  const [isRunning, setIsRunning] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState<{ scanned: number; alertsQueued: number } | null>(null);

  const handleRun = async () => {
    setIsRunning(true);
    try {
      const res = await fetch("/api/admin/run-expiry-check", {
        method: "POST",
      });
      const data = await res.json();
      
      if (data.success) {
        setResult(data.data);
        setShowResult(true);
      }
    } catch (error) {
      console.error("Failed to run check", error);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <>
      <Button
        onClick={handleRun}
        disabled={isRunning}
        variant="outline"
        className="border-warning-200 text-warning-700 hover:bg-warning-50"
      >
        {isRunning ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Running...
          </>
        ) : (
          <>
            <Zap className="w-4 h-4 mr-2" /> Run Expiry Check
          </>
        )}
      </Button>

      <Dialog open={showResult} onOpenChange={setShowResult}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-success-600" />
              Expiry Check Completed
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-3xl font-bold text-gray-900">{result?.scanned}</p>
                <p className="text-sm text-gray-500 mt-1">Items Scanned</p>
              </div>
              <div className="bg-brand-50 rounded-lg p-4 text-center">
                <p className="text-3xl font-bold text-brand-700">{result?.alertsQueued}</p>
                <p className="text-sm text-gray-500 mt-1">Alerts Queued</p>
              </div>
            </div>
            <p className="text-sm text-gray-500">
              Alert emails have been queued for processing. Run{" "}
              <code className="bg-gray-100 px-1 rounded text-xs">npm run worker</code>{" "}
              to send them via Resend.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
