"use client";

import { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import EmployeeList from '@/components/employees/EmployeeList';
import { toast } from 'sonner';
import { Loader2, Plus } from 'lucide-react';
import { useRole } from '@/hooks/useRole';
import { employeeRoles } from '@/lib/dataset/employee-roles';

export default function EmployeesPage() {
  const { canEdit } = useRole();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [businessState, setBusinessState] = useState<string>(""); // ✅ new

  // Fetch business state once
  useEffect(() => {
    fetch("/api/businesses")
      .then((res) => res.json())
      .then((data) => {
        setBusinessState(data.business?.state || "");
      })
      .catch(() => {});
  }, []);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      const res = await fetch(`/api/employees?${params}`);
      const data = await res.json();
      if (res.ok) {
        setEmployees(data.employees);
      }
    } catch (error) {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleAddEmployee = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    const form = e.currentTarget;
    const formData = new FormData(form);
    const data = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      roleTitle: formData.get('roleTitle') as string,
    };

    try {
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        toast.success('Employee added');
        setAddDialogOpen(false);
        fetchEmployees();
        form.reset();
      } else {
        const err = await res.json();
        toast.error(err.error || 'Failed to add employee');
      }
    } catch {
      toast.error('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    if (!canEdit) return;
    if (!confirm('Delete this employee?')) return;
    try {
      const res = await fetch(`/api/employees/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Employee deleted');
        fetchEmployees();
      } else {
        toast.error('Delete failed');
      }
    } catch {
      toast.error('Network error');
    }
  };

  const handleCsvImport = () => {
    if (!canEdit) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      setImporting(true);
      const formData = new FormData();
      formData.append('file', file);
      try {
        const res = await fetch('/api/employees/import', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (res.ok) {
          toast.success(`Imported ${data.count} employees`);
          fetchEmployees();
        } else {
          toast.error(data.error || 'Import failed');
        }
      } catch {
        toast.error('Network error');
      } finally {
        setImporting(false);
      }
    };
    input.click();
  };

  const handleUploadSuccess = () => {
    fetchEmployees(); // refresh list after upload
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employees</h1>
          <p className="text-gray-500 mt-1">
            Manage your team and track employee certifications.
          </p>
        </div>

        {canEdit && (
          <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
            <DialogTrigger className="inline-flex items-center justify-center rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
              <Plus className="w-4 h-4 mr-2" /> Add Employee
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Employee</DialogTitle>
              </DialogHeader>

              <form onSubmit={handleAddEmployee} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="name" className="text-sm font-medium text-gray-700">
                    Full name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="John Doe"
                    required
                    className="w-full h-11 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium text-gray-700">
                    Email (optional)
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="employee@example.com"
                    className="w-full h-11 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="roleTitle" className="text-sm font-medium text-gray-700">
                    Role
                  </label>
                  <select
                    id="roleTitle"
                    name="roleTitle"
                    required
                    className="w-full h-11 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="">Select a role</option>
                    {employeeRoles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setAddDialogOpen(false)}
                    className="h-11 px-4 text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-11 px-4 text-white bg-brand-600 rounded-md shadow-sm hover:bg-brand-700 disabled:opacity-50"
                  >
                    {submitting ? 'Adding...' : 'Add Employee'}
                  </button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <EmployeeList
        employees={employees}
        onDelete={handleDeleteEmployee}
        search={search}
        onSearchChange={setSearch}
        onAddClick={() => setAddDialogOpen(true)}
        onImportClick={handleCsvImport}
        importing={importing}
        canEdit={canEdit}
        businessState={businessState}           // ✅ pass businessState down
        onUploadSuccess={handleUploadSuccess}   // ✅ refresh after upload
      />
    </div>
  );
}