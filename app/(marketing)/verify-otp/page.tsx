"use client";

import Link from "next/link";
import { Shield } from "lucide-react";
import OtpVerificationForm from "@/components/auth/OtpVerificationForm";

export default function VerifyOtpPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">RegularIQ</span>
          </Link>
        </div>
      </nav>
      <div className="flex-1 flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-brand-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Verify your email</h1>
            <p className="text-gray-600 mt-2">
              We sent a 6-digit code to your email address. Enter it below to continue.
            </p>
          </div>
          <OtpVerificationForm />
        </div>
      </div>
    </div>
  );
}
