"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Key, Copy, Plus, Trash2, Eye, EyeOff } from "lucide-react";

const sampleKeys = [
  { id: "1", label: "Production API Key", lastUsed: "Apr 10, 2025", createdAt: "Jan 15, 2025", prefix: "riq_live_" },
  { id: "2", label: "Development API Key", lastUsed: "Apr 12, 2025", createdAt: "Mar 1, 2025", prefix: "riq_test_" },
];

export default function ApiKeyManager() {
  const [showKey, setShowKey] = useState<string | null>(null);

  return (
    <div className="space-y-6 max-w-2xl">
      <Card className="border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Key className="w-5 h-5 text-brand-600" />
              <h3 className="font-semibold text-gray-900">API Keys</h3>
            </div>
            <Badge variant="secondary" className="bg-purple-50 text-purple-700">Professional Plan</Badge>
          </div>
          <p className="text-sm text-gray-500 mb-6">Manage API keys for programmatic access to your compliance data.</p>

          {/* Create new key */}
          <div className="flex gap-3 mb-6">
            <Input placeholder="Key label (e.g., 'Production')" className="h-10 flex-1" id="new-api-key-label" />
            <Button className="bg-brand-600 hover:bg-brand-700 text-white h-10">
              <Plus className="w-4 h-4 mr-1" /> Generate Key
            </Button>
          </div>

          {/* Key list */}
          <div className="space-y-3">
            {sampleKeys.map((key) => (
              <div key={key.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">{key.label}</p>
                  <p className="text-xs text-gray-400 font-mono mt-1">
                    {showKey === key.id ? `${key.prefix}sk_xxxxxxxxxxxxxxxxxxxxxxxxxxxx` : `${key.prefix}sk_••••••••••••••••`}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">Last used: {key.lastUsed} · Created: {key.createdAt}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => setShowKey(showKey === key.id ? null : key.id)} className="h-8 w-8 p-0">
                    {showKey === key.id ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0"><Copy className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-danger-600"><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
