import React from "react";
import { cn } from "../lib/utils";
import { ContentCard } from "./ContentCard";

interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: React.ReactNode;
  hint?: string;
  trend?: {
    value: string;
    kind: "up" | "down" | "flat";
  };
  children?: React.ReactNode;
}

export function StatCard({
  label,
  value,
  hint,
  trend,
  children,
  className,
  ...props
}: StatCardProps) {
  return (
    <ContentCard className={cn("fin-ai-card--stat", className)} {...props}>
      <div>
        <span className="fin-ai-stat-label">{label}</span>
        <div className="fin-ai-stat-value">{value}</div>
      </div>
      <div className="fin-ai-stat-footer">
        {trend && (
          <span
            className={cn(
              "fin-ai-stat-trend",
              trend.kind === "up" && "fin-ai-stat-trend--up",
              trend.kind === "down" && "fin-ai-stat-trend--down",
              trend.kind === "flat" && "fin-ai-stat-trend--flat",
            )}
          >
            {trend.value}
          </span>
        )}
        {hint && <span className="fin-ai-stat-hint">{hint}</span>}
        {children}
      </div>
    </ContentCard>
  );
}
