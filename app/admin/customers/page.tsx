"use client";

import CustomerTable from "@/components/admin/CustomerTable";

export default function AdminCustomersPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <p className="text-gray-500 mt-1">Manage all customer accounts and subscriptions.</p>
      </div>
      <CustomerTable />
    </div>
  );
}
