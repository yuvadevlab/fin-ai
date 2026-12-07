"use client";

import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { Button } from "@fin-ai/ui";
import { Show } from "@yuva-devlab/ui";

export interface EntityEmptyStateProps {
  /** Leading icon element rendered inside the empty-state badge. */
  icon: ReactNode;
  /** Primary heading text. */
  title: string;
  /** Supporting description text. */
  description: string;
  /** Optional primary CTA label; omitted when read-only. */
  actionLabel?: string;
  /** Click handler for the primary CTA. */
  onAction?: () => void;
  /** Whether the active workspace is read-only. */
  isReadOnly?: boolean;
}

/**
 * Shared empty-state panel for FinAI entity pages (Goals, Budgets, etc.).
 */
export function EntityEmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  isReadOnly = false,
}: EntityEmptyStateProps) {
  return (
    <div className="fn-entity-empty">
      <div className="fn-entity-empty-icon">{icon}</div>
      <h3 className="fn-entity-empty-title">{title}</h3>
      <p className="fn-entity-empty-desc">{description}</p>
      <Show when={!isReadOnly && Boolean(actionLabel) && Boolean(onAction)}>
        <Button size="sm" onClick={onAction} className="fn-entity-empty-btn">
          <Plus className="fn-icon-md" /> {actionLabel}
        </Button>
      </Show>
    </div>
  );
}
