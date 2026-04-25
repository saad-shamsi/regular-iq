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
import { Switch } from "@/components/ui/switch";
import { Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { usStates } from "@/lib/us-states";
import { restaurantSubtypes } from "@/lib/dataset/restaurant-subtypes";

interface EditBusinessModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData: any;
  onSubmit: (data: any) => void;
}

export default function EditBusinessModal({
  open,
  onOpenChange,
  initialData,
  onSubmit,
}: EditBusinessModalProps) {
  const normalizeStateToFullName = (value: string) => {
    const v = (value || "").trim();
    if (!v) return "";

    const byName = usStates.find((s) => s.name.toLowerCase() === v.toLowerCase());
    if (byName) return byName.name;

    const byCode = usStates.find((s) => s.code.toLowerCase() === v.toLowerCase());
    if (byCode) return byCode.name;

    return v;
  };

  const [formData, setFormData] = useState({
    name: "",
    restaurantSubtype: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    employeeCount: "1_5",
    servesAlcohol: false,
    hasDelivery: false,
    hasDineIn: true,
  });
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        restaurantSubtype: initialData.restaurantSubtype || "",
        address: initialData.address || "",
        city: initialData.city || "",
        state: normalizeStateToFullName(initialData.state || ""),
        postalCode: initialData.postalCode || "",
        employeeCount: initialData.employeeCount || "1_5",
        servesAlcohol: initialData.servesAlcohol ?? false,
        hasDelivery: initialData.hasDelivery ?? false,
        hasDineIn: initialData.hasDineIn ?? true,
      });
    }
  }, [initialData, open]);

  const handleGeocode = async () => {
    if (!formData.address || !formData.city || !formData.state) {
      toast.error("Address, city, and state are required");
      return;
    }
    setVerifying(true);
    try {
      const query = `${formData.address}, ${formData.city}, ${formData.state}`;
      const res = await fetch(`/api/geocode?address=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (data.result?.addressMatches?.length > 0) {
        const match = data.result.addressMatches[0];
        const comp = match.addressComponents || {};
        setFormData(prev => ({
          ...prev,
          address: match.matchedAddress?.split(",")[0] || prev.address,
          city: comp.city || prev.city,
          state: normalizeStateToFullName(comp.state || prev.state),
          postalCode: comp.zip || prev.postalCode,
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
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Edit Business Information</DialogTitle>
        </DialogHeader>
        <div className="overflow-y-auto pr-2 flex-1">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Business Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="restaurantSubtype">Restaurant Subtype</Label>
              <select
                id="restaurantSubtype"
                value={formData.restaurantSubtype}
                onChange={(e) => setFormData({ ...formData, restaurantSubtype: e.target.value })}
                className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm"
                required
              >
                <option value="">Select subtype</option>
                {restaurantSubtypes.map((subtype) => (
                  <option key={subtype} value={subtype}>{subtype}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Street Address</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <select
                  id="state"
                  value={normalizeStateToFullName(formData.state)}
                  onChange={(e) =>
                    setFormData({ ...formData, state: normalizeStateToFullName(e.target.value) })
                  }
                  className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Select state</option>
                  {usStates.map((s) => (
                    <option key={s.code} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between rounded-md border border-gray-200 px-3 py-2">
                <Label htmlFor="servesAlcohol" className="text-sm">Serves alcohol</Label>
                <Switch
                  id="servesAlcohol"
                  checked={formData.servesAlcohol}
                  onCheckedChange={(checked) => setFormData({ ...formData, servesAlcohol: checked })}
                />
              </div>
              <div className="flex items-center justify-between rounded-md border border-gray-200 px-3 py-2">
                <Label htmlFor="hasDelivery" className="text-sm">Offers delivery</Label>
                <Switch
                  id="hasDelivery"
                  checked={formData.hasDelivery}
                  onCheckedChange={(checked) => setFormData({ ...formData, hasDelivery: checked })}
                />
              </div>
              <div className="flex items-center justify-between rounded-md border border-gray-200 px-3 py-2">
                <Label htmlFor="hasDineIn" className="text-sm">Dine‑in available</Label>
                <Switch
                  id="hasDineIn"
                  checked={formData.hasDineIn}
                  onCheckedChange={(checked) => setFormData({ ...formData, hasDineIn: checked })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="postalCode">ZIP Code</Label>
                <Input
                  id="postalCode"
                  value={formData.postalCode}
                  onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="employeeCount">Employees</Label>
                <select
                  id="employeeCount"
                  value={formData.employeeCount}
                  onChange={(e) => setFormData({ ...formData, employeeCount: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="1_5">1‑5</option>
                  <option value="6_20">6‑20</option>
                  <option value="21_50">21‑50</option>
                  <option value="50_plus">50+</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={handleGeocode}
                disabled={verifying}
                className="mr-auto"
              >
                {verifying ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Search className="w-4 h-4 mr-2" />}
                Verify Address
              </Button>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}