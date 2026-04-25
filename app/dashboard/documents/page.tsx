"use client";

import DocumentVault from "@/components/documents/DocumentVault";

export default function DocumentsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Document Vault</h1>
        <p className="text-gray-500 mt-1">Upload, organize, and manage all your compliance documents in one secure place.</p>
      </div>
      <DocumentVault />
    </div>
  );
}
