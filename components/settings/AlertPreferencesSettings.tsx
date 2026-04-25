"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Bell, Send, Loader2, Pencil, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

const alertDayOptions = [90, 60, 30, 14, 7, 1];

export default function AlertPreferencesSettings() {
  const [alertDays, setAlertDays] = useState<number[]>([]);
  const [companyEmail, setCompanyEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);

  // Email change flow state
  const [changeDialogOpen, setChangeDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [newEmailDialogOpen, setNewEmailDialogOpen] = useState(false);
  const [otpDialogOpen, setOtpDialogOpen] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [processing, setProcessing] = useState(false);
  const [emailCheck, setEmailCheck] = useState<{
    isRegistered: boolean;
    role: string | null;
    fullName: string | null;
  } | null>(null);
  const [showWarning, setShowWarning] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);

  useEffect(() => {
    fetch("/api/business/alert-settings")
      .then((res) => res.json())
      .then((data) => {
        setAlertDays(data.alertDays || [90, 60, 30, 14, 7, 1]);
        setCompanyEmail(data.companyAlertEmail || "");
      })
      .catch(() => toast.error("Failed to load settings"))
      .finally(() => setLoading(false));
  }, []);

  const checkEmail = async (email: string) => {
    if (!email) {
      setEmailCheck(null);
      setShowWarning(false);
      return;
    }
    setCheckingEmail(true);
    try {
      const res = await fetch(`/api/user/check-email?email=${encodeURIComponent(email)}`);
      const data = await res.json();
      const isRegistered = data.isRegistered === true;
      setEmailCheck(data);
      setShowWarning(isRegistered);
    } catch {
      setEmailCheck(null);
      setShowWarning(false);
    } finally {
      setCheckingEmail(false);
    }
  };

  const toggleDay = (day: number) => {
    setAlertDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => b - a)
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/business/alert-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertDays }),
      });
      if (res.ok) {
        toast.success("Company alert settings saved");
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to save settings");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSaving(false);
    }
  };

  const handleSendTest = async () => {
  if (sendingTest) return; // ✅ Prevent duplicate requests
  setSendingTest(true);
  try {
    const res = await fetch("/api/alerts/test", {
      method: "POST",
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(`Test alert sent to ${data.sentTo.join(", ")}`);
    } else {
      toast.error(data.error || "Failed to send test alert");
    }
  } catch {
    toast.error("Network error");
  } finally {
    setSendingTest(false);
  }
};

  const handleInitiateChange = () => {
    setChangeDialogOpen(false);
    setConfirmDialogOpen(true);
  };

  const handleConfirm = () => {
    setConfirmDialogOpen(false);
    setNewEmailDialogOpen(true);
  };

  const handleSendOtp = async () => {
    if (!newEmail) {
      toast.error("Please enter a new email address");
      return;
    }
    setProcessing(true);
    try {
      const res = await fetch("/api/business/verify-new-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Verification code sent to new email");
        setNewEmailDialogOpen(false);
        setOtpDialogOpen(true);
      } else {
        toast.error(data.error || "Failed to send OTP");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setProcessing(false);
    }
  };

  const handleOtpSubmit = async () => {
    setProcessing(true);
    try {
      const res = await fetch("/api/business/confirm-new-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Company alert email updated");
        setCompanyEmail(data.newEmail);
        setOtpDialogOpen(false);
        setOtp("");
        setNewEmail("");
      } else {
        toast.error(data.error || "Invalid OTP");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <Card className="border-gray-200">
        <CardContent className="p-6 space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <Bell className="w-5 h-5 text-brand-600" />
            <h3 className="font-semibold text-gray-900">Company Alert Settings</h3>
          </div>
          <p className="text-sm text-gray-500">
            Configure the company‑wide alert email and lead times. Alerts will be sent to this
            address in addition to individual user preferences.
          </p>

          <div className="space-y-2">
            <Label>Company Alert Email</Label>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-gray-50 border border-gray-200 rounded-md px-3 py-2 text-sm text-gray-700">
                {companyEmail || "Not set"}
              </div>
              <Dialog open={changeDialogOpen} onOpenChange={setChangeDialogOpen}>
                <DialogTrigger className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                  <Pencil className="w-4 h-4 mr-1" />
                  Change
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Change Company Alert Email</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <p className="text-sm text-gray-600">
                      You are about to change the company alert email. You will need to confirm the new email address.
                    </p>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setChangeDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleInitiateChange}>Continue</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <Separator />

          <div>
            <Label className="mb-3 block">Company Alert Lead Times</Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {alertDayOptions.map((day) => (
                <div
                  key={day}
                  className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50"
                  onClick={() => toggleDay(day)}
                >
                  <Checkbox
                    id={`company-pref-${day}`}
                    checked={alertDays.includes(day)}
                    onCheckedChange={() => toggleDay(day)}
                  />
                  <Label htmlFor={`company-pref-${day}`} className="text-sm cursor-pointer">
                    {day} days before
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test Alert */}
      <Card className="border-gray-200">
        <CardContent className="p-6">
          <h3 className="font-semibold text-gray-900 mb-2">Send Test Alert</h3>
          <p className="text-sm text-gray-500 mb-4">
            Send a test email to verify your alert configuration.
          </p>
          <Button variant="outline" onClick={handleSendTest} disabled={sendingTest}>
            {sendingTest ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Send className="w-4 h-4 mr-2" />
            )}
            Send Test Email
          </Button>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} className="bg-brand-600 hover:bg-brand-700 text-white">
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
            </>
          ) : (
            "Save Lead Times"
          )}
        </Button>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Change</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-gray-600">
              Are you sure you want to change the company alert email? You will need to verify the new email address.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setConfirmDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleConfirm}>Yes, Continue</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* New Email Dialog */}
      <Dialog open={newEmailDialogOpen} onOpenChange={setNewEmailDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enter New Email Address</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="newEmail">New Company Alert Email</Label>
              <Input
                id="newEmail"
                type="email"
                value={newEmail}
                onChange={(e) => {
                  setNewEmail(e.target.value);
                  checkEmail(e.target.value);
                }}
                placeholder="alerts@yourcompany.com"
              />
              {checkingEmail && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
              
              {newEmail === companyEmail && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2 mt-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-800">
                    This is already the current company alert email.
                  </div>
                </div>
              )}

              {showWarning && emailCheck && newEmail !== companyEmail && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2 mt-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-yellow-800">
                    <p className="font-medium">Warning</p>
                    <p>
                      This email belongs to a registered user ({emailCheck.fullName},{" "}
                      {emailCheck.role}). Are you sure you want to use it?
                    </p>
                  </div>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setNewEmailDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleSendOtp} 
                disabled={!newEmail || processing || newEmail === companyEmail}
              >
                {processing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Send Verification Code
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* OTP Dialog */}
      <Dialog open={otpDialogOpen} onOpenChange={setOtpDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Verify OTP</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-gray-600">
              A verification code has been sent to {newEmail}. Please enter it below.
            </p>
            <div className="space-y-2">
              <Label htmlFor="otp">OTP Code</Label>
              <Input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="6-digit code"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOtpDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleOtpSubmit} disabled={!otp || processing}>
                {processing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Verify & Update
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}