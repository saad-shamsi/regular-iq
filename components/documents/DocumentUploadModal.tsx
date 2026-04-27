"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, UploadCloud, AlertCircle, CheckCircle2, FileText, Info, Calendar as CalendarIcon, Hash } from "lucide-react";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  complianceItemId: string;
  expectedDocType: string;
  businessNameHint: string;
  guideUrl?: string | null;
  guideCost?: string | null;
  guideProcess?: string | null;
  penaltyInfo?: string | null;
  onSuccess: () => void;
}

export default function DocumentUploadModal({
  open,
  onOpenChange,
  complianceItemId,
  expectedDocType,
  businessNameHint,
  guideUrl,
  guideCost,
  guideProcess,
  penaltyInfo,
  onSuccess,
}: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);
  
  // Manual override states
  const [manualIssueDate, setManualIssueDate] = useState("");
  const [manualExpiryDate, setManualExpiryDate] = useState("");
  const [manualDocumentNumber, setManualDocumentNumber] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setValidationResult(null); // Reset on new file
      setManualIssueDate("");
      setManualExpiryDate("");
      setManualDocumentNumber("");
    }
  };

  const pollValidationStatus = async (documentId: string) => {
    try {
      const res = await fetch(`/api/documents/${documentId}/validate`);
      const data = await res.json();
      
      if (data.validationStatus !== "validating") {
        setValidating(false);
        setValidationResult(data);
        
        // Initialize manual fields with AI extracted data
        if (data.extractedData) {
          if (data.extractedData.issueDate) setManualIssueDate(data.extractedData.issueDate.split('T')[0]);
          if (data.extractedData.expiryDate) setManualExpiryDate(data.extractedData.expiryDate.split('T')[0]);
          if (data.extractedData.documentNumber) setManualDocumentNumber(data.extractedData.documentNumber);
        }

        if (data.validationStatus === "valid") {
          toast.success("Document verified successfully!");
          setTimeout(() => {
            onSuccess();
            onOpenChange(false);
          }, 2000);
        } else {
          toast.warning("Verification finished with warnings.");
        }
      } else {
        // Continue polling
        setTimeout(() => pollValidationStatus(documentId), 2000);
      }
    } catch (err) {
      setValidating(false);
      toast.error("Error checking validation status.");
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("complianceItemId", complianceItemId);
    formData.append("expectedDocType", expectedDocType);
    formData.append("businessName", businessNameHint);

    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Upload failed");
      }

      const data = await res.json();
      setUploading(false);
      setValidating(true);
      
      // Start polling
      pollValidationStatus(data.document._id);
    } catch (err: any) {
      setUploading(false);
      toast.error(err.message || "Upload failed");
    }
  };

  const handleSaveAndContinue = async () => {
    if (!validationResult?.document?._id && !validationResult?.extractedData) return;
    
    // Fallback to assuming documentId is in validationResult since the polling didn't explicitly return it
    // Wait, pollValidationStatus fetches /api/documents/[id]/validate which returns the document and result
    const documentId = validationResult.document?._id || validationResult.documentId;
    
    if (documentId) {
      if (!manualIssueDate || !manualExpiryDate) {
        toast.error("Please provide both Issue Date and Expiry Date.");
        return;
      }
      
      setIsSaving(true);
      try {
        await fetch(`/api/documents/${documentId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            issueDate: manualIssueDate || null,
            expiryDate: manualExpiryDate || null,
            documentNumber: manualDocumentNumber || null,
          }),
        });
      } catch (err) {
        console.error("Failed to update document manually", err);
      } finally {
        setIsSaving(false);
      }
    }
    
    onSuccess();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden bg-white border-0 shadow-2xl rounded-2xl">
        <div className="flex flex-col md:flex-row h-full max-h-[80vh]">
          {/* Left panel: Guide & Info */}
          <div className="w-full md:w-2/5 bg-slate-50 p-6 border-b md:border-b-0 md:border-r border-slate-200 overflow-y-auto">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Info className="w-4 h-4 text-brand-500" /> How to get this
            </h3>
            
            <div className="space-y-4">
              {guideProcess && (
                <div>
                  <h4 className="text-xs font-semibold uppercase text-slate-500 mb-1 tracking-wider">Process</h4>
                  <p className="text-sm text-slate-700 leading-relaxed">{guideProcess}</p>
                </div>
              )}
              
              {guideCost && (
                <div>
                  <h4 className="text-xs font-semibold uppercase text-slate-500 mb-1 tracking-wider">Estimated Cost</h4>
                  <p className="text-sm text-slate-700">{guideCost}</p>
                </div>
              )}
              
              {penaltyInfo && (
                <div className="bg-danger-50 border border-danger-100 p-3 rounded-lg mt-2">
                  <h4 className="text-xs font-semibold uppercase text-danger-700 mb-1 tracking-wider flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Penalty Risk
                  </h4>
                  <p className="text-xs text-danger-800 leading-relaxed">{penaltyInfo}</p>
                </div>
              )}
              
              {guideUrl && (
                <Button 
                  variant="outline" 
                  className="w-full mt-4 text-xs font-medium"
                  onClick={() => window.open(guideUrl, "_blank")}
                >
                  Visit Official Portal
                </Button>
              )}
            </div>
          </div>

          {/* Right panel: Upload & Validation */}
          <div className="w-full md:w-3/5 p-6 flex flex-col justify-center">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-xl font-bold text-slate-900">{expectedDocType}</DialogTitle>
              <p className="text-sm text-slate-500 mt-1">Upload a clear photo or PDF for AI verification.</p>
            </DialogHeader>

            {validating ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-4 text-center">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-brand-100 rounded-full"></div>
                  <div className="w-16 h-16 border-4 border-brand-500 rounded-full border-t-transparent animate-spin absolute top-0 left-0"></div>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">AI is verifying your document...</p>
                  <p className="text-xs text-slate-500 mt-1">Checking dates and validity</p>
                </div>
              </div>
            ) : validationResult ? (
              <div className="space-y-6 animate-fade-in">
                <div className={`p-4 rounded-xl border ${
                  validationResult.validationStatus === "valid" ? "bg-success-50 border-success-200" :
                  validationResult.validationStatus === "invalid" ? "bg-danger-50 border-danger-200" :
                  "bg-warning-50 border-warning-200"
                }`}>
                  <div className="flex items-start gap-3">
                    {validationResult.validationStatus === "valid" ? <CheckCircle2 className="w-5 h-5 text-success-600 mt-0.5" /> :
                     validationResult.validationStatus === "invalid" ? <AlertCircle className="w-5 h-5 text-danger-600 mt-0.5" /> :
                     <Info className="w-5 h-5 text-warning-600 mt-0.5" />}
                    <div>
                      <p className={`font-medium ${
                        validationResult.validationStatus === "valid" ? "text-success-900" :
                        validationResult.validationStatus === "invalid" ? "text-danger-900" :
                        "text-warning-900"
                      }`}>
                        {validationResult.validationStatus === "valid" ? "Verification Successful" :
                         validationResult.validationStatus === "invalid" ? "Verification Failed" :
                         "Manual Review Needed"}
                      </p>
                      <p className="text-sm mt-1 opacity-80">{validationResult.validationMessage}</p>
                    </div>
                  </div>
                </div>
                
                {validationResult.extractedData && (
                  <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Extracted Details (Editable)</h4>
                    <div className="space-y-4 text-sm">
                      {validationResult.extractedData.documentTypeDetected && (
                        <div className="flex justify-between items-center"><span className="text-slate-500">Detected Type:</span><span className="font-medium text-slate-900 text-right">{validationResult.extractedData.documentTypeDetected}</span></div>
                      )}
                      {validationResult.extractedData.businessName && (
                        <div className="flex justify-between items-center"><span className="text-slate-500">Name:</span><span className="font-medium text-slate-900 text-right">{validationResult.extractedData.businessName}</span></div>
                      )}
                      
                      {/* Editable Fields */}
                      <div className="grid gap-3 pt-2 border-t border-slate-200">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-medium text-slate-600 flex items-center gap-1"><Hash className="w-3 h-3"/> Document Number</label>
                          <input type="text" className="w-full text-sm rounded-md border border-slate-300 px-3 py-1.5 focus:outline-brand-500 bg-white" placeholder="e.g. LIC-12345" value={manualDocumentNumber} onChange={(e) => setManualDocumentNumber(e.target.value)} />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-slate-600 flex items-center gap-1"><CalendarIcon className="w-3 h-3"/> Issue Date</label>
                            <input type="date" className="w-full text-sm rounded-md border border-slate-300 px-3 py-1.5 focus:outline-brand-500 bg-white" value={manualIssueDate} onChange={(e) => setManualIssueDate(e.target.value)} />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-medium text-slate-600 flex items-center gap-1"><CalendarIcon className="w-3 h-3"/> Expiry Date</label>
                            <input type="date" className="w-full text-sm rounded-md border border-slate-300 px-3 py-1.5 focus:outline-brand-500 bg-white" value={manualExpiryDate} onChange={(e) => setManualExpiryDate(e.target.value)} />
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t border-slate-200"><span className="text-slate-500">AI Confidence:</span><span className="font-medium text-slate-900">{Math.round(validationResult.extractedData.confidence * 100)}%</span></div>
                    </div>
                  </div>
                )}
                
                <div className="flex gap-3 pt-2">
                  <Button variant="outline" className="flex-1 border-slate-300 text-slate-700 hover:bg-slate-50" onClick={() => { setFile(null); setValidationResult(null); }}>
                    {validationResult.validationStatus === "invalid" ? "Upload Correct Document" : "Try Again"}
                  </Button>
                  <Button 
                    className={`flex-1 ${validationResult.validationStatus === "invalid" ? "bg-slate-900 hover:bg-slate-800" : "bg-brand-600 hover:bg-brand-700"}`} 
                    onClick={handleSaveAndContinue}
                    disabled={isSaving}
                  >
                    {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                    {validationResult.validationStatus === "valid" ? "Confirm & Continue" : "Save & Proceed Anyway"}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-slate-300 border-dashed rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                    <UploadCloud className="w-10 h-10 text-slate-400 mb-3" />
                    {file ? (
                      <>
                        <p className="text-sm font-medium text-brand-600 truncate max-w-[200px]">{file.name}</p>
                        <p className="text-xs text-slate-500 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-medium text-slate-700">Click to upload or drag and drop</p>
                        <p className="text-xs text-slate-500 mt-1">PDF, PNG, JPG (max. 15MB)</p>
                      </>
                    )}
                  </div>
                  <input type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg,.webp" onChange={handleFileChange} />
                </label>

                <div className="flex justify-end gap-3">
                  <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                  <Button onClick={handleUpload} disabled={!file || uploading} className="bg-brand-600 hover:bg-brand-700">
                    {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />}
                    Upload & Verify
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
