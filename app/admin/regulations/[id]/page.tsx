"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Sparkles, Save } from "lucide-react";
import Link from "next/link";

export default function AdminRegulationDetailPage() {
  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <Link href="/admin/regulations">
        <Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4 mr-1" /> Back</Button>
      </Link>
      <h1 className="text-2xl font-bold text-gray-900">Edit Regulation</h1>

      <Card className="border-gray-200">
        <CardContent className="p-6 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="reg-title">Title</Label>
            <Input id="reg-title" defaultValue="Food Service Establishment Permit" className="h-10" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select defaultValue="food_safety">
                <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="health_safety">Health & Safety</SelectItem>
                  <SelectItem value="licence">Licences</SelectItem>
                  <SelectItem value="labour">Labour</SelectItem>
                  <SelectItem value="fire">Fire Safety</SelectItem>
                  <SelectItem value="tax">Tax</SelectItem>
                  <SelectItem value="food_safety">Food Safety</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Jurisdiction</Label>
              <Select defaultValue="state">
                <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="federal">Federal</SelectItem>
                  <SelectItem value="state">State</SelectItem>
                  <SelectItem value="local">Local</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reg-summary">Plain English Summary</Label>
            <Textarea id="reg-summary" rows={3} defaultValue="Permit from your local health department authorizing you to prepare and sell food to the public." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="reg-explanation">Full Explanation</Label>
            <Textarea id="reg-explanation" rows={6} defaultValue="A Food Service Establishment Permit is required for any business that prepares, serves, or sells food..." />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="reg-penalty-min">Min Penalty ($)</Label>
              <Input id="reg-penalty-min" type="number" defaultValue="500" className="h-10" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-penalty-max">Max Penalty ($)</Label>
              <Input id="reg-penalty-max" type="number" defaultValue="10000" className="h-10" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reg-source">Source URL</Label>
            <Input id="reg-source" defaultValue="https://www.cdph.ca.gov/..." className="h-10" />
          </div>
          <div className="flex items-center gap-3 pt-4">
            <Button className="bg-brand-600 hover:bg-brand-700 text-white"><Save className="w-4 h-4 mr-1" /> Save</Button>
            <Button variant="outline"><Sparkles className="w-4 h-4 mr-1" /> Enrich with AI</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
