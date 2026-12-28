import React from "react";
import { cn } from "../lib/utils";
import { ContentCard } from "./ContentCard";
import { SectionHeader } from "./SectionHeader";

export interface ChartCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  hint?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}

export function ChartCard({ title, hint, action, children, className, ...props }: ChartCardProps) {
  return (
    <ContentCard className={cn("fin-ai-chart-card", className)} {...props}>
      <div className="fin-ai-chart-card-header">
        <SectionHeader title={title} />
        {(hint || action) && (
          <div className="fin-ai-chart-card-actions">
            {hint && <div className="fin-ai-chart-card-hint">{hint}</div>}
            {action}
          </div>
        )}
      </div>
      <div className="fin-ai-chart-card-body">{children}</div>
    </ContentCard>
  );
}
