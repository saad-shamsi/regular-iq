"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Upload, Download } from "lucide-react";
import EmployeeCard from "./EmployeeCard";

interface EmployeeListProps {
  employees: any[];
  onDelete: (id: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onAddClick: () => void;
  onImportClick: () => void;
  importing: boolean;
  canEdit: boolean;
  businessState: string;          // ✅ new
  onUploadSuccess: () => void;    // ✅ new
}

export default function EmployeeList({
  employees,
  onDelete,
  search,
  onSearchChange,
  onImportClick,
  importing,
  canEdit,
  businessState,
  onUploadSuccess,
}: EmployeeListProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search employees..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
        {canEdit && (
          <Button variant="outline" onClick={onImportClick} disabled={importing}>
            {importing ? (
              "Importing..."
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" /> Import CSV
              </>
            )}
          </Button>
        )}
      </div>

      {employees.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No employees yet. Add your first team member.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {employees.map((emp) => (
            <EmployeeCard
              key={emp._id}
              employee={{ ...emp, businessState }}   // ✅ inject businessState
              onDelete={() => onDelete(emp._id)}
              canDelete={canEdit}
              onUploadSuccess={onUploadSuccess}
            />
          ))}
        </div>
      )}
    </div>
  );
}