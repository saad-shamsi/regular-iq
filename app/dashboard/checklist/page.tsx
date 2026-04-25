"use client";

import { useState } from "react";
import ChecklistFilters from "@/components/checklist/ChecklistFilters";
import RegulationList from "@/components/checklist/RegulationList";
import { useRole } from "@/hooks/useRole";

export default function ChecklistPage() {
  const { canEdit } = useRole();

  // Filter state
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all-categories");
  const [jurisdiction, setJurisdiction] = useState("all-jurisdictions");
  const [status, setStatus] = useState("all-statuses");

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Compliance Checklist</h1>
        <p className="text-gray-500 mt-1">
          All regulations applicable to your business. Track status, upload documents, and stay compliant.
        </p>
      </div>

      {/* Pass filter state and setters to ChecklistFilters */}
      <ChecklistFilters
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        jurisdiction={jurisdiction}
        onJurisdictionChange={setJurisdiction}
        status={status}
        onStatusChange={setStatus}
        disabled={!canEdit}
      />

      {/* Pass filter values and canEdit to RegulationList */}
      <RegulationList
        search={search}
        category={category}
        jurisdiction={jurisdiction}
        status={status}
        canEdit={canEdit}
      />

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800">
        <strong>Legal Disclaimer:</strong> This checklist is for informational purposes only and does not constitute legal advice. Please consult a qualified legal professional for compliance guidance specific to your situation.
      </div>
    </div>
  );
}