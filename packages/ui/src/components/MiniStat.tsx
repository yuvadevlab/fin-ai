import React from "react";
import { cn } from "../lib/utils";
import { ContentCard } from "./ContentCard";

interface MiniStatProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: React.ReactNode;
  sub?: string;
  icon?: React.ReactNode;
}

export function MiniStat({ label, value, sub, icon, className, ...props }: MiniStatProps) {
  return (
    <ContentCard className={cn("fin-ai-ministat", className)} {...props}>
      <div className="fin-ai-ministat-body">
        <p className="fin-ai-ministat-label">{label}</p>
        <p className="fin-ai-ministat-value">{value}</p>
        {sub && <p className="fin-ai-ministat-sub">{sub}</p>}
      </div>
      {icon && <div className="fin-ai-ministat-icon">{icon}</div>}
    </ContentCard>
  );
}
