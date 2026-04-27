"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Trash2, Eye, Download, Loader2, FileText, User, Briefcase, Shield } from "lucide-react";
import DocumentViewer from "@/components/ui/DocumentViewer";
import { toast } from "sonner";

interface Document {
  _id: string;
  name: string;
  fileName: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
  entityType: "business" | "employee";
  entityId: string;
  documentType?: string;
  entityName?: string;
  entityRole?: string;
  certificationName?: string;
  aiValidated?: boolean;
  validationStatus?: string;
  issueDate?: string;
  expiryDate?: string;
}

export default function DocumentVault() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [viewerDocumentId, setViewerDocumentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDocuments = () => {
    setLoading(true);
    fetch("/api/documents")
      .then((res) => res.json())
      .then((data) => setDocuments(data.documents))
      .catch(() => toast.error("Failed to load documents"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUpload = async (file: File) => {
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("entityType", "vault");
    formData.append("entityId", "general");

    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Upload failed");
      }
      toast.success("Document uploaded");
      fetchDocuments();
    } catch (error: any) {
      toast.error(error.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this document? This will also remove it from any linked employee or compliance item.")) return;
    try {
      const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast.success("Document deleted");
      fetchDocuments();
    } catch {
      toast.error("Delete failed");
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    else return (bytes / 1048576).toFixed(1) + " MB";
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => fileInputRef.current?.click()} disabled={uploading}>
          {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
          Upload Document
        </Button>
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleUpload(file);
          }}
        />
      </div>

      {documents.length === 0 ? (
        <Card className="border-gray-200">
          <CardContent className="p-12 text-center text-gray-500">
            <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            No documents yet. Upload your first document.
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.map((doc) => (
            <Card key={doc._id} className="border-gray-200 hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-gray-900 truncate">{doc.name}</p>
                      {doc.validationStatus === "valid" && (
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${doc.aiValidated ? 'bg-brand-100 text-brand-700' : 'bg-blue-100 text-blue-700'}`}>
                          {doc.aiValidated ? "AI Verified" : "User Verified"}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatFileSize(doc.size)} • {new Date(doc.uploadedAt).toLocaleDateString()}
                    </p>
                    
                    {(doc.issueDate || doc.expiryDate) && (
                      <div className="mt-2 text-xs text-slate-500 flex gap-3">
                        {doc.issueDate && <span>Issued: <span className="font-medium text-slate-700">{new Date(doc.issueDate).toLocaleDateString()}</span></span>}
                        {doc.expiryDate && <span>Expires: <span className="font-medium text-slate-700">{new Date(doc.expiryDate).toLocaleDateString()}</span></span>}
                      </div>
                    )}

                    <div className="mt-2 space-y-1 text-xs">
                      {doc.entityType === "employee" && (
                        <>
                          <div className="flex items-center gap-1 text-gray-600">
                            <User className="w-3 h-3" />
                            <span className="font-medium">{doc.entityName || "Unknown Employee"}</span>
                          </div>
                          <div className="flex items-center gap-1 text-gray-500">
                            <Briefcase className="w-3 h-3" />
                            <span>{doc.entityRole || "No role"}</span>
                          </div>
                          {doc.certificationName && (
                            <div className="flex items-center gap-1 text-gray-500">
                              <Shield className="w-3 h-3" />
                              <span>{doc.certificationName}</span>
                            </div>
                          )}
                        </>
                      )}
                      {doc.entityType === "business" && (
                        <div className="flex items-center gap-1 text-gray-600">
                          <Shield className="w-3 h-3" />
                          <span className="font-medium">{doc.entityName || "Compliance Item"}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 ml-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      title="View"
                      onClick={() => setViewerDocumentId(doc._id)}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      title="Download"
                      onClick={() => {
                        window.location.href = `/api/documents/${doc._id}/download`;
                      }}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-danger-600"
                      onClick={() => handleDelete(doc._id)}
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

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