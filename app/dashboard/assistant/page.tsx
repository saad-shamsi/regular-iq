"use client";

import ChatInterface from "@/components/assistant/ChatInterface";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useRole } from "@/hooks/useRole";

export default function AssistantPage() {
  const { loading, isOwner, isManager } = useRole();

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!isOwner && !isManager) {
    return (
      <Card className="border-gray-200 max-w-2xl">
        <CardContent className="p-6">
          <h1 className="text-xl font-semibold text-gray-900">Assistant Access Restricted</h1>
          <p className="text-sm text-gray-600 mt-2">
            The AI assistant is available to Owner and Manager roles only.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">AI Assistant</h1>
        <p className="text-gray-500 mt-1">
          Ask compliance questions using your business context and tracked records.
        </p>
      </div>

      <ChatInterface />
    </div>
  );
}
