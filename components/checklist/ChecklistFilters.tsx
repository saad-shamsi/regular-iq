"use client";

import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface ChecklistFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  jurisdiction: string;
  onJurisdictionChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  disabled?: boolean;
}

export default function ChecklistFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  jurisdiction,
  onJurisdictionChange,
  status,
  onStatusChange,
  disabled = false,
}: ChecklistFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3 items-center">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Search regulations..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9"
          disabled={disabled}
        />
      </div>
      <select
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="flex h-10 w-[160px] rounded-md border border-gray-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={disabled}
      >
        <option value="all-categories">All categories</option>
        <option value="licence">Licences</option>
        <option value="food_safety">Food Safety</option>
        <option value="fire">Fire Safety</option>
        <option value="labour">Labour</option>
        <option value="tax">Tax</option>
        <option value="health_safety">Health & Safety</option>
      </select>
      <select
        value={jurisdiction}
        onChange={(e) => onJurisdictionChange(e.target.value)}
        className="flex h-10 w-[160px] rounded-md border border-gray-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={disabled}
      >
        <option value="all-jurisdictions">All jurisdictions</option>
        <option value="federal">Federal</option>
        <option value="state">State</option>
        <option value="local">Local</option>
      </select>
      <select
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        className="flex h-10 w-[160px] rounded-md border border-gray-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={disabled}
      >
        <option value="all-statuses">All statuses</option>
        <option value="active">Active</option>
        <option value="expiring_soon">Expiring Soon</option>
        <option value="expired">Expired</option>
        <option value="missing">Missing</option>
      </select>
    </div>
  );
}