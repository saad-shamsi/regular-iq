"use client";

import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Download } from "lucide-react";

type DocumentMeta = {
  _id: string;
  name: string;
  fileName: string;
  mimeType: string;
};

interface DocumentViewerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentId: string | null;
  title?: string;
}

const IMAGE_MIME_PREFIX = "image/";

export default function DocumentViewer({ open, onOpenChange, documentId, title }: DocumentViewerProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doc, setDoc] = useState<DocumentMeta | null>(null);

  const viewUrl = useMemo(() => {
    if (!documentId) return "";
    return `/api/documents/${documentId}/view?t=${Date.now()}`;
  }, [documentId, open]);

  const downloadUrl = useMemo(() => {
    if (!documentId) return "";
    return `/api/documents/${documentId}/download`;
  }, [documentId]);

  useEffect(() => {
    if (!open || !documentId) {
      return;
    }

    const loadMetadata = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/documents");
        if (!res.ok) {
          throw new Error("Failed to load document metadata");
        }

        const payload = await res.json();
        const matched = (payload.documents || []).find((item: DocumentMeta) => item._id === documentId);

        if (!matched) {
          throw new Error("Document not found");
        }

        setDoc({
          _id: matched._id,
          name: matched.name,
          fileName: matched.fileName,
          mimeType: matched.mimeType,
        });
      } catch (err: any) {
        setDoc(null);
        setError(err?.message || "Could not open document");
      } finally {
        setLoading(false);
      }
    };

    loadMetadata();
  }, [open, documentId]);

  const isPdf = doc?.mimeType === "application/pdf";
  const isImage = !!doc?.mimeType?.startsWith(IMAGE_MIME_PREFIX);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl w-[95vw] h-[85vh] flex flex-col">
        <DialogHeader className="flex flex-row items-center justify-between gap-3 pr-8">
          <DialogTitle className="truncate">
            {title || doc?.name || doc?.fileName || "Document Viewer"}
          </DialogTitle>
          {documentId && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                window.location.href = downloadUrl;
              }}
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          )}
        </DialogHeader>

        <div className="flex-1 rounded-md border border-gray-200 overflow-hidden bg-gray-50">
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : error ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 px-6 text-center">
              <p className="text-sm text-gray-600">{error}</p>
              {documentId && (
                <Button
                  variant="outline"
                  onClick={() => {
                    window.location.href = downloadUrl;
                  }}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Instead
                </Button>
              )}
            </div>
          ) : isPdf ? (
            <iframe
              src={viewUrl}
              className="w-full h-full bg-white"
              title={doc?.name || "PDF document"}
            />
          ) : isImage ? (
            <div className="h-full flex items-center justify-center p-4">
              <img
                src={viewUrl}
                alt={doc?.name || "Document image"}
                className="max-h-full max-w-full object-contain rounded"
              />
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center gap-3 px-6 text-center">
              <p className="text-sm text-gray-600">
                This file type cannot be previewed inline. Please download to view it.
              </p>
              {documentId && (
                <Button
                  variant="outline"
                  onClick={() => {
                    window.location.href = downloadUrl;
                  }}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
