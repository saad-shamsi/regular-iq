"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, Eye, Trash2, FileText, ImageIcon } from "lucide-react";

interface DocumentCardProps {
  document: {
    _id: string;
    filename: string;
    regulation?: string;
    uploadDate: string;
    expiryDate?: string | null;
    status: string;
    fileType: string;
    fileSizeBytes: number;
  };
  canDelete?: boolean; // ✅ new prop
}

export default function DocumentCard({ document: doc, canDelete = true }: DocumentCardProps) {
  const isPdf = doc.fileType?.includes("pdf") || doc.filename?.endsWith(".pdf");

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const uploadDateFormatted = formatDate(doc.uploadDate) || "Unknown";
  const expiryDateFormatted = formatDate(doc.expiryDate);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this document?")) return;
    try {
      const res = await fetch(`/api/documents/${doc._id}`, { method: "DELETE" });
      if (res.ok) {
        window.location.reload();
      } else {
        alert("Delete failed");
      }
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  return (
    <Card className="border-gray-200 hover:shadow-md transition-all group">
      <CardContent className="p-0">
        <div className="h-32 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center rounded-t-lg">
          {isPdf ? (
            <FileText className="w-12 h-12 text-danger-400" />
          ) : (
            <ImageIcon className="w-12 h-12 text-brand-400" />
          )}
        </div>
        <div className="p-4">
          <p className="text-sm font-medium text-gray-900 truncate mb-1">{doc.filename}</p>
          <p className="text-xs text-gray-400 mb-2">{doc.regulation || "—"}</p>
          <div className="flex items-center justify-between mb-3">
            <Badge
              className={doc.status === "active" ? "status-active" : "status-expired"}
              variant="secondary"
            >
              {doc.status}
            </Badge>
            <span className="text-xs text-gray-400">
              {(doc.fileSizeBytes / 1024).toFixed(0)} KB
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
            <span>Uploaded {uploadDateFormatted}</span>
            {expiryDateFormatted && <span>· Expires {expiryDateFormatted}</span>}
          </div>
          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button size="sm" variant="ghost" className="h-7 text-xs">
              <Eye className="w-3 h-3 mr-1" /> Preview
            </Button>
            <Button size="sm" variant="ghost" className="h-7 text-xs">
              <Download className="w-3 h-3 mr-1" /> Download
            </Button>
            {canDelete && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs text-danger-600"
                onClick={handleDelete}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}