"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Mail, Trash2, Upload, Eye, Loader2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import DocumentViewer from "@/components/ui/DocumentViewer";
import { useRef, useState } from "react";
import { toast } from "sonner";

interface Certification {
  _id?: string;
  certificationName: string;
  status: 'active' | 'expiring_soon' | 'expired' | 'missing';
  expiryDate?: string;
  documentId?: string;
  requiredByLaw?: boolean;
}

interface EmployeeCardProps {
  employee: {
    _id: string;
    name: string;
    email?: string;
    roleTitle?: string;
    certifications: Certification[];
    businessState?: string;
  };
  onDelete: () => void;
  canDelete?: boolean;
  onUploadSuccess?: () => void;
}

const statusBadge: Record<string, { label: string; class: string }> = {
  active: { label: "Valid", class: "bg-success-50 text-success-700" },
  expiring_soon: { label: "Expiring", class: "bg-warning-50 text-warning-700" },
  expired: { label: "Expired", class: "bg-danger-50 text-danger-700" },
  missing: { label: "Missing", class: "bg-gray-50 text-gray-700" },
};

export default function EmployeeCard({
  employee,
  onDelete,
  canDelete = true,
  onUploadSuccess,
}: EmployeeCardProps) {
  const [uploadingFor, setUploadingFor] = useState<string | null>(null);
  const [selectedCertId, setSelectedCertId] = useState<string | null>(null);
  const [detailCert, setDetailCert] = useState<Certification | null>(null);
  const [viewerDocumentId, setViewerDocumentId] = useState<string | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [certDetails, setCertDetails] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initials = employee.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleUploadClick = (certId: string) => {
    setSelectedCertId(certId);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedCertId) return;

    setUploadingFor(selectedCertId);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("entityType", "employee");
    formData.append("entityId", employee._id);
    formData.append("certificationId", selectedCertId);

    try {
      const res = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Upload failed");
      }
      const data = await res.json();

      await fetch(`/api/employees/${employee._id}/certifications`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificationId: selectedCertId,
          documentId: data.document._id,
          status: "active",
        }),
      });

      toast.success("Document uploaded successfully");
      onUploadSuccess?.();
    } catch (error: any) {
      toast.error(error.message || "Upload failed");
    } finally {
      setUploadingFor(null);
      setSelectedCertId(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleViewDetails = async (cert: Certification) => {
    setDetailCert(cert);
    setDetailLoading(true);
    setCertDetails(null);
    try {
      const params = new URLSearchParams({
        state: employee.businessState || "",
        role: employee.roleTitle || "",
        certification: cert.certificationName,
      });
      const res = await fetch(`/api/certifications/details?${params}`);
      if (res.ok) {
        const data = await res.json();
        setCertDetails(data.certification);
      } else {
        toast.error("Could not load certification details");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <>
      <Card className="border-gray-200 hover:shadow-md transition-all relative">
        {canDelete && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 text-gray-400 hover:text-danger-600"
            onClick={onDelete}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
        <CardContent className="p-5">
          <div className="flex items-center gap-3 mb-4">
            <Avatar className="w-10 h-10">
              <AvatarFallback className="bg-brand-100 text-brand-700 text-sm font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-semibold text-gray-900">{employee.name}</p>
              <p className="text-xs text-gray-500">{employee.roleTitle || "No role"}</p>
            </div>
          </div>
          {employee.email && (
            <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-3">
              <Mail className="w-3 h-3" /> {employee.email}
            </div>
          )}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Certifications
            </p>
            {employee.certifications.length === 0 ? (
              <p className="text-xs text-gray-400">No certifications tracked</p>
            ) : (
              employee.certifications.map((cert) => {
                const badge = statusBadge[cert.status] || statusBadge.missing;
                return (
                  <div key={cert._id} className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">
                      {cert.certificationName}
                      {cert.requiredByLaw && <span className="text-danger-500 ml-1">*</span>}
                    </span>
                    <div className="flex items-center gap-1">
                      <Badge className={`${badge.class} text-[10px]`} variant="secondary">
                        {badge.label}
                      </Badge>
                      {/* Details button */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => handleViewDetails(cert)}
                      >
                        <FileText className="w-3 h-3" />
                      </Button>
                      {/* View or Upload button */}
                      {cert.documentId ? (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => setViewerDocumentId(cert.documentId || null)}
                        >
                          <Eye className="w-3 h-3" />
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => handleUploadClick(cert._id!)}
                          disabled={uploadingFor === cert._id}
                        >
                          {uploadingFor === cert._id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Upload className="w-3 h-3" />
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".pdf,.jpg,.jpeg,.png,.webp"
          onChange={handleFileChange}
        />
      </Card>

      {/* Details Dialog */}
      <Dialog open={!!detailCert} onOpenChange={() => setDetailCert(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{detailCert?.certificationName}</DialogTitle>
          </DialogHeader>
          {detailLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : certDetails ? (
            <div className="space-y-4 text-sm">
              <p className="text-gray-600">{certDetails.summary}</p>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t">
                <div>
                  <span className="text-gray-500">Renewal Period:</span>
                  <p className="font-medium">{certDetails.renewalPeriod}</p>
                </div>
                <div>
                  <span className="text-gray-500">Requires Exam:</span>
                  <p className="font-medium">{certDetails.requiresExam ? "Yes" : "No"}</p>
                </div>
                <div>
                  <span className="text-gray-500">Requirement Level:</span>
                  <p className="font-medium capitalize">{certDetails.requirementLevel}</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">No details available.</p>
          )}
        </DialogContent>
      </Dialog>

      <DocumentViewer
        open={!!viewerDocumentId}
        onOpenChange={(open) => {
          if (!open) {
            setViewerDocumentId(null);
          }
        }}
        documentId={viewerDocumentId}
      />
    </>
  );
}