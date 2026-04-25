"use client";

import { useDropzone } from "react-dropzone";
import { FileUp, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadDropzoneProps {
  onUpload: (file: File) => Promise<void>;
  uploading: boolean;
}

export default function UploadDropzone({ onUpload, uploading }: UploadDropzoneProps) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: async (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        await onUpload(acceptedFiles[0]);
      }
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    accept: {
      "application/pdf": [".pdf"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
    },
    disabled: uploading,
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer",
        isDragActive
          ? "border-brand-400 bg-brand-50/30"
          : "border-gray-300 hover:border-brand-400 hover:bg-brand-50/20",
        uploading && "opacity-50 cursor-not-allowed"
      )}
    >
      <input {...getInputProps()} />
      <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
        {uploading ? (
          <Loader2 className="w-7 h-7 text-gray-400 animate-spin" />
        ) : (
          <FileUp className="w-7 h-7 text-gray-400" />
        )}
      </div>
      <p className="text-sm font-medium text-gray-700 mb-1">
        {uploading
          ? "Uploading..."
          : isDragActive
          ? "Drop the file here"
          : "Drag & drop files here, or click to browse"}
      </p>
      <p className="text-xs text-gray-400">PDF, JPG, PNG — Max 10MB per file</p>
    </div>
  );
}