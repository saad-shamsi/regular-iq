"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface OtpVerificationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pendingUpdate: { type: "personal" | "business"; data: any } | null;
  onVerified: () => void;
}

export default function OtpVerificationModal({
  open,
  onOpenChange,
  pendingUpdate,
  onVerified,
}: OtpVerificationModalProps) {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  // When modal opens, trigger OTP send
  useEffect(() => {
    if (open && pendingUpdate) {
      sendOtp();
    }
  }, [open, pendingUpdate]);

  const sendOtp = async () => {
    if (!pendingUpdate) return;
    setSending(true);
    try {
      const res = await fetch("/api/user/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: pendingUpdate.type,
          data: pendingUpdate.data,
          action: "send-otp",
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error || "Failed to send OTP");
        onOpenChange(false);
      }
    } catch {
      toast.error("Network error");
      onOpenChange(false);
    } finally {
      setSending(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingUpdate) return;
    setLoading(true);
    try {
      const res = await fetch("/api/user/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: pendingUpdate.type,
          data: pendingUpdate.data,
          otp,
          action: "verify",
        }),
      });
      if (res.ok) {
        toast.success("Profile updated");
        onVerified();
      } else {
        const err = await res.json();
        toast.error(err.error || "Invalid OTP");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Verify OTP</DialogTitle>
        </DialogHeader>
        {sending ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : (
          <form onSubmit={handleVerify} className="space-y-4">
            <p className="text-sm text-gray-600">
              A verification code has been sent to your email. Enter it below to confirm changes.
            </p>
            <div className="space-y-2">
              <Label htmlFor="otp">OTP Code</Label>
              <Input
                id="otp"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="6-digit code"
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Verify & Save
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}