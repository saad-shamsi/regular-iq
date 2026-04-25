"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

type Customer = {
  id: string;
  name: string;
  owner: string;
  email: string;
  plan: string;
  mrr: number;
  score: number;
  signupDate: string;
  status: string;
};

const planColors: Record<string, string> = {
  starter: "bg-gray-50 text-gray-700",
  business: "bg-brand-50 text-brand-700",
  professional: "bg-purple-50 text-purple-700",
};

export default function CustomerTable() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCustomers() {
      try {
        const res = await fetch("/api/admin/customers");
        const json = await res.json();
        if (json.success) {
          setCustomers(json.data);
        }
      } catch (err) {
        console.error("Failed to load customers", err);
      } finally {
        setLoading(false);
      }
    }
    loadCustomers();
  }, []);

  return (
    <Card className="border-gray-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search customers..." className="pl-10 h-9" />
          </div>
          <div className="text-sm text-gray-500">
            Total MRR: <span className="font-bold text-gray-900">${customers.reduce((s, c) => s + c.mrr, 0)}</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Business</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>MRR</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Signup Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-4 text-gray-500">Loading customers...</TableCell>
                </TableRow>
              ) : customers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-4 text-gray-500">No customers found.</TableCell>
                </TableRow>
              ) : (
                customers.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell>
                      <div><p className="text-sm">{c.owner}</p><p className="text-xs text-gray-400">{c.email}</p></div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={`${planColors[c.plan] || "bg-gray-100"} capitalize text-xs`}>{c.plan}</Badge>
                    </TableCell>
                    <TableCell className="font-medium">${c.mrr}</TableCell>
                    <TableCell>
                      <span className={`font-semibold ${c.score >= 75 ? "text-success-600" : c.score >= 50 ? "text-warning-600" : "text-danger-600"}`}>
                        {c.score}%
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">{c.signupDate}</TableCell>
                    <TableCell><Badge variant="secondary" className="status-active text-xs capitalize">{c.status}</Badge></TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
