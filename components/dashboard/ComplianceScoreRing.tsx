"use client";

import { useEffect, useState } from "react";

interface ComplianceScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
}

export default function ComplianceScoreRing({
  score,
  size = 200,
  strokeWidth = 16,
}: ComplianceScoreRingProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 100);
    return () => clearTimeout(timer);
  }, [score]);

  const getColor = (s: number) => {
    if (s >= 90) return { stroke: "#16A34A", bg: "#F0FDF4", text: "#15803D" };
    if (s >= 75) return { stroke: "#65A30D", bg: "#F7FEE7", text: "#4D7C0F" };
    if (s >= 50) return { stroke: "#D97706", bg: "#FFFBEB", text: "#B45309" };
    return { stroke: "#DC2626", bg: "#FEF2F2", text: "#B91C1C" };
  };

  const colors = getColor(score);

  const getLabel = (s: number) => {
    if (s >= 90) return "Excellent";
    if (s >= 75) return "Good";
    if (s >= 50) return "Fair";
    return "Needs Attention";
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth={strokeWidth}
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={colors.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-[1500ms] ease-out"
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-4xl font-extrabold transition-colors"
            style={{ color: colors.text }}
          >
            {animatedScore}%
          </span>
          <span className="text-sm text-gray-500 font-medium mt-1">
            {getLabel(score)}
          </span>
        </div>
      </div>
    </div>
  );
}
