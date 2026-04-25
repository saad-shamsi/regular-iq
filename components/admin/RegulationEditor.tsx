"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Search, Edit, Sparkles, ToggleLeft, ToggleRight } from "lucide-react";
import Link from "next/link";

const regulations = [
  { id: "1", title: "Business Operating Licence", category: "licence", jurisdiction: "local", enriched: true, active: true },
  { id: "2", title: "Food Service Establishment Permit", category: "food_safety", jurisdiction: "state", enriched: true, active: true },
  { id: "3", title: "Fire Safety Inspection Certificate", category: "fire", jurisdiction: "local", enriched: true, active: true },
  { id: "4", title: "Liquor Licence", category: "licence", jurisdiction: "state", enriched: false, active: true },
  { id: "5", title: "Food Handler Certificates", category: "food_safety", jurisdiction: "state", enriched: true, active: true },
  { id: "6", title: "Workers Compensation Insurance", category: "labour", jurisdiction: "state", enriched: false, active: true },
  { id: "7", title: "EIN Registration", category: "tax", jurisdiction: "federal", enriched: true, active: true },
  { id: "8", title: "ADA Compliance", category: "health_safety", jurisdiction: "federal", enriched: false, active: false },
];

export default function RegulationEditor() {
  return (
    <Card className="border-gray-200">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input placeholder="Search regulations..." className="pl-10 h-9" />
          </div>
          <span className="text-sm text-gray-500">{regulations.length} total</span>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Jurisdiction</TableHead>
                <TableHead>AI Enriched</TableHead>
                <TableHead>Active</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {regulations.map((reg) => (
                <TableRow key={reg.id}>
                  <TableCell className="font-medium text-sm">{reg.title}</TableCell>
                  <TableCell><Badge variant="secondary" className="text-xs capitalize">{reg.category.replace("_", " ")}</Badge></TableCell>
                  <TableCell className="text-sm text-gray-500 capitalize">{reg.jurisdiction}</TableCell>
                  <TableCell>
                    {reg.enriched ? (
                      <Badge variant="secondary" className="status-active text-xs"><Sparkles className="w-3 h-3 mr-1" /> Yes</Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs">No</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {reg.active ? <ToggleRight className="w-5 h-5 text-success-600" /> : <ToggleLeft className="w-5 h-5 text-gray-300" />}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Link href={`/admin/regulations/${reg.id}`}>
                        <Button variant="ghost" size="sm" className="h-7"><Edit className="w-3 h-3 mr-1" /> Edit</Button>
                      </Link>
                      {!reg.enriched && (
                        <Button variant="ghost" size="sm" className="h-7 text-brand-600"><Sparkles className="w-3 h-3 mr-1" /> Enrich</Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
