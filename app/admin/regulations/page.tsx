"use client";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import RegulationEditor from "@/components/admin/RegulationEditor";
import ExpiryCheckButton from "@/components/admin/ExpiryCheckButton";

export default function AdminRegulationsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Regulations</h1>
          <p className="text-gray-500 mt-1">Manage the regulation database.</p>
        </div>
        <div className="flex items-center gap-3">
          <ExpiryCheckButton />
          <Button className="bg-brand-600 hover:bg-brand-700 text-white">
            <Plus className="w-4 h-4 mr-1" /> Add Regulation
          </Button>
        </div>
      </div>
      <RegulationEditor />
    </div>
  );
}
