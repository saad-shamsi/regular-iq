"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Upload,
  Calendar,
  MapPin,
  Eye,
  Download,
  Trash2,
  Loader2,
  FileText,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import DocumentViewer from "@/components/ui/DocumentViewer";

interface RegulationDetail {
  _id: string;
  title: string;
  description: string;
  category: string;
  jurisdiction: string;
  status: string;
  expiryDate?: string;
  documentId?: string | null;
}

interface LinkedDocument {
  _id: string;
  name: string;
  fileName: string;
  mimeType: string;
  uploadedAt: string;
  size: number;
}

export default function RegulationDetailPage() {
  const params = useParams();
  const [regulation, setRegulation] = useState<RegulationDetail | null>(null);
  const [linkedDocument, setLinkedDocument] = useState<LinkedDocument | null>(null);
  const [viewerDocumentId, setViewerDocumentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadRegulation = useCallback(async () => {
    setLoading(true);
    try {
      const regulationRes = await fetch(`/api/regulations/${params.id}`);
      if (!regulationRes.ok) {
        throw new Error("Failed to fetch regulation");
      }

      const regulationData = await regulationRes.json();
      const nextRegulation = regulationData.regulation as RegulationDetail;
      setRegulation(nextRegulation);

      if (nextRegulation?.documentId) {
        const docsRes = await fetch("/api/documents");
        if (docsRes.ok) {
          const docsData = await docsRes.json();
          const matchedDoc = (docsData.documents || []).find(
            (doc: LinkedDocument) => doc._id === nextRegulation.documentId
          );
          setLinkedDocument(matchedDoc || null);
        } else {
          setLinkedDocument(null);
        }
      } else {
        setLinkedDocument(null);
      }
    } catch {
      toast.error("Failed to load regulation");
      setRegulation(null);
      setLinkedDocument(null);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    loadRegulation();
  }, [loadRegulation]);

  const handleFileUpload = async (file: File) => {
    if (!regulation) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("entityType", "business");
    formData.append("entityId", regulation._id);
    formData.append("documentType", "compliance");

    try {
      const res = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();

      await fetch(`/api/regulations/${regulation._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId: data.document._id, status: "active" }),
      });

      toast.success("Document uploaded");
      await loadRegulation();
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = async () => {
    if (!regulation?.documentId) return;
    if (!confirm("Delete this document? Linked compliance status will be set to pending.")) {
      return;
    }

    setDeleting(true);
    try {
      const deleteRes = await fetch(`/api/documents/${regulation.documentId}`, {
        method: "DELETE",
      });
      if (!deleteRes.ok) {
        throw new Error("Delete failed");
      }

      const patchRes = await fetch(`/api/regulations/${regulation._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId: null, status: "pending" }),
      });

      if (!patchRes.ok) {
        throw new Error("Failed to update regulation status");
      }

      toast.success("Document deleted");
      await loadRegulation();
    } catch {
      toast.error("Failed to delete document");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!regulation) {
    return <div className="text-center py-12 text-gray-500">Regulation not found.</div>;
  }

  const daysLeft = regulation.expiryDate
    ? Math.ceil((new Date(regulation.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <Link href="/dashboard/checklist">
        <Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4 mr-1" /> Back to Checklist</Button>
      </Link>

      <div>
        <div className="flex items-center gap-3 mb-2 flex-wrap">
          <h1 className="text-2xl font-bold text-gray-900">{regulation.title}</h1>
          <Badge className={
            regulation.status === "active" ? "bg-success-50 text-success-700" :
            regulation.status === "expiring_soon" ? "bg-warning-50 text-warning-700" :
            regulation.status === "expired" ? "bg-danger-50 text-danger-700" :
            "bg-gray-50 text-gray-700"
          }>
            {regulation.status}
          </Badge>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <Badge variant="secondary">{regulation.category}</Badge>
          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {regulation.jurisdiction}</span>
          {regulation.expiryDate && (
            <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Expires {new Date(regulation.expiryDate).toLocaleDateString()} ({daysLeft} days)</span>
          )}
        </div>
      </div>

      <Card className="border-gray-200">
        <CardContent className="p-6">
          <h2 className="font-semibold text-gray-900 mb-3">Summary</h2>
          <p className="text-gray-600 leading-relaxed">{regulation.description}</p>
        </CardContent>
      </Card>

      {/* Document Upload Section */}
      <Card className="border-gray-200">
        <CardContent className="p-6">
          <h2 className="font-semibold text-gray-900 mb-3">Linked Document</h2>
          {regulation.documentId ? (
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg gap-3 flex-wrap">
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">
                  {linkedDocument?.name || linkedDocument?.fileName || "Uploaded document"}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {linkedDocument?.uploadedAt
                    ? `Uploaded ${new Date(linkedDocument.uploadedAt).toLocaleDateString()}`
                    : "Attached to this compliance item"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setViewerDocumentId(regulation.documentId || null)}
                >
                  <Eye className="w-4 h-4 mr-1" /> View
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    window.location.href = `/api/documents/${regulation.documentId}/download`;
                  }}
                >
                  <Download className="w-4 h-4 mr-1" /> Download
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-danger-600"
                  disabled={deleting}
                  onClick={handleDeleteDocument}
                >
                  {deleting ? (
                    <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4 mr-1" />
                  )}
                  Delete
                </Button>
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center">
              <FileText className="w-8 h-8 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500 mb-3">No document uploaded yet</p>
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="bg-brand-600 hover:bg-brand-700 text-white"
              >
                {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                Upload Document
              </Button>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <DocumentViewer
        open={!!viewerDocumentId}
        onOpenChange={(open) => {
          if (!open) {
            setViewerDocumentId(null);
          }
        }}
        documentId={viewerDocumentId}
      />
    </div>
  );
}