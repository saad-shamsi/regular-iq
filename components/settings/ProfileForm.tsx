"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Loader2, Upload, Pencil } from "lucide-react";
import { toast } from "sonner";
import EditPersonalModal from "./EditPersonalModal";
import EditBusinessModal from "./EditBusinessModal";
import OtpVerificationModal from "./OtpVerificationModal";

export default function ProfileForm() {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [business, setBusiness] = useState<any>(null);

  const [personalModalOpen, setPersonalModalOpen] = useState(false);
  const [businessModalOpen, setBusinessModalOpen] = useState(false);
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [pendingUpdate, setPendingUpdate] = useState<any>(null);
  const [updateType, setUpdateType] = useState<"personal" | "business">("personal");

  const fetchData = async () => {
    try {
      const userRes = await fetch("/api/auth/me");
      const userData = await userRes.json();
      setUser(userData.user);

      const businessRes = await fetch("/api/businesses");
      const businessData = await businessRes.json();
      const business = businessData.business || businessData;
      setBusiness(business);
    } catch (error) {
      toast.error("Failed to load profile data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleEditPersonal = () => {
    setUpdateType("personal");
    setPersonalModalOpen(true);
  };

  const handleEditBusiness = () => {
    setUpdateType("business");
    setBusinessModalOpen(true);
  };

  const handlePersonalSubmit = (data: any) => {
    setPendingUpdate({ type: "personal", data });
    setPersonalModalOpen(false);
    setOtpModalOpen(true);
  };

  const handleBusinessSubmit = (data: any) => {
    setPendingUpdate({ type: "business", data });
    setBusinessModalOpen(false);
    setOtpModalOpen(true);
  };

  const handleOtpVerified = () => {
    setOtpModalOpen(false);
    setPendingUpdate(null);
    fetchData();
    toast.success("Profile updated successfully");
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <Card className="border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Personal Information</h3>
            <Button variant="outline" size="sm" onClick={handleEditPersonal}>
              <Pencil className="w-4 h-4 mr-1" />
              Edit
            </Button>
          </div>
          <div className="space-y-3 text-sm">
            <div><span className="text-gray-500">Full Name:</span> {user?.fullName || "—"}</div>
            <div><span className="text-gray-500">Email:</span> {user?.email || "—"}</div>
            <div><span className="text-gray-500">Phone:</span> {user?.phone || "—"}</div>
            <div><span className="text-gray-500">Address:</span> {user?.personalAddress || "—"}</div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Business Information</h3>
            <Button variant="outline" size="sm" onClick={handleEditBusiness}>
              <Pencil className="w-4 h-4 mr-1" />
              Edit
            </Button>
          </div>
          <div className="space-y-3 text-sm">
            <div><span className="text-gray-500">Business Name:</span> {business?.name || "—"}</div>
            <div><span className="text-gray-500">Business Type:</span> {business?.businessType || "Restaurant"}</div>
            <div><span className="text-gray-500">Restaurant Subtype:</span> {business?.restaurantSubtype || "—"}</div>
            <div><span className="text-gray-500">Address:</span> {business?.address || "—"}</div>
            <div><span className="text-gray-500">City:</span> {business?.city || "—"}</div>
            <div><span className="text-gray-500">State:</span> {business?.state || "—"}</div>
            <div><span className="text-gray-500">ZIP:</span> {business?.postalCode || "—"}</div>
            <div><span className="text-gray-500">Employees:</span> {business?.employeeCount?.replace("_", "-") || "—"}</div>
            <div><span className="text-gray-500">Serves Alcohol:</span> {business?.servesAlcohol ? "Yes" : "No"}</div>
            <div><span className="text-gray-500">Offers Delivery:</span> {business?.hasDelivery ? "Yes" : "No"}</div>
            <div><span className="text-gray-500">Dine-in Available:</span> {business?.hasDineIn ? "Yes" : "No"}</div>
          </div>
        </CardContent>
      </Card>

      <EditPersonalModal
        open={personalModalOpen}
        onOpenChange={setPersonalModalOpen}
        initialData={user}
        onSubmit={handlePersonalSubmit}
      />
      <EditBusinessModal
        open={businessModalOpen}
        onOpenChange={setBusinessModalOpen}
        initialData={business}
        onSubmit={handleBusinessSubmit}
      />
      <OtpVerificationModal
        open={otpModalOpen}
        onOpenChange={setOtpModalOpen}
        pendingUpdate={pendingUpdate}
        onVerified={handleOtpVerified}
      />
    </div>
  );
}