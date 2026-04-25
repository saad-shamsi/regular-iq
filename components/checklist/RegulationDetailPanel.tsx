"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface RegulationDetailPanelProps {
  regulation: {
    title: string;
    fullExplanation: string;
    typicalPenaltyMin: number | null;
    typicalPenaltyMax: number | null;
    sourceUrl: string;
  };
}

export default function RegulationDetailPanel({ regulation }: RegulationDetailPanelProps) {
  return (
    <Card className="border-gray-200">
      <CardContent className="p-6">
        <h3 className="font-semibold text-gray-900 mb-3">{regulation.title}</h3>
        <p className="text-sm text-gray-600 leading-relaxed mb-4">{regulation.fullExplanation}</p>
        {regulation.typicalPenaltyMin && (
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="secondary" className="text-xs">Penalty</Badge>
            <span className="text-sm text-gray-700">
              ${regulation.typicalPenaltyMin.toLocaleString()} — ${regulation.typicalPenaltyMax?.toLocaleString()}
            </span>
          </div>
        )}
        <a href={regulation.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-600 hover:underline">
          View source →
        </a>
      </CardContent>
    </Card>
  );
}
