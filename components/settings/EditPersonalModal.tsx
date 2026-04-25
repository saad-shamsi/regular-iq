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
import { Loader2, Search } from "lucide-react";
import { toast } from "sonner";

interface EditPersonalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData: any;
  onSubmit: (data: any) => void;
}

export default function EditPersonalModal({
  open,
  onOpenChange,
  initialData,
  onSubmit,
}: EditPersonalModalProps) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    personalAddress: "",
  });
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        fullName: initialData.fullName || "",
        email: initialData.email || "",
        phone: initialData.phone || "",
        personalAddress: initialData.personalAddress || "",
      });
    }
  }, [initialData, open]);

  const handleGeocode = async () => {
    if (!formData.personalAddress) return;
    setVerifying(true);
    try {
      const res = await fetch(`/api/geocode?address=${encodeURIComponent(formData.personalAddress)}`);
      const data = await res.json();
      if (data.result?.addressMatches?.length > 0) {
        const match = data.result.addressMatches[0];
        setFormData(prev => ({
          ...prev,
          personalAddress: match.matchedAddress || prev.personalAddress,
        }));
        toast.success("Address verified");
      } else {
        toast.error("Address not found");
      }
    } catch {
      toast.error("Geocoding failed");
    } finally {
      setVerifying(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Personal Information</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="personalAddress">Address</Label>
            <div className="flex gap-2">
              <Input
                id="personalAddress"
                value={formData.personalAddress}
                onChange={(e) => setFormData({ ...formData, personalAddress: e.target.value })}
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleGeocode}
                disabled={verifying}
              >
                {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              </Button>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Continue</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}