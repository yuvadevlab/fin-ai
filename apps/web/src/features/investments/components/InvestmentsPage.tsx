"use client";

import React, { useMemo } from "react";
import { Plus, Pencil } from "lucide-react";
import {
  Button,
  CHART_COLORS,
  CategoryPie,
  ContentCard,
  DataTable,
  PageContainer,
  PageHeader,
  SectionHeader,
  Show,
  StatCard,
  Text,
  cn,
} from "@fin-ai/ui";
import { PrivacyMoney, ReadOnlyWorkspaceBanner } from "@/components";

import { useInvestments, Investment } from "../api";
import { InvestmentDialog } from "./InvestmentDialog";
import { UpdateInvestmentValueDialog } from "./UpdateInvestmentValueDialog";
import { UI_COPY } from "@/lib/ui-copy";
import { useWorkspace } from "@/providers";

const ASSET_CLASS_LABELS: Record<Investment["assetClass"], string> = {
  MUTUAL_FUND: UI_COPY.INVESTMENTS.ASSET_CLASS_DISPLAY.MUTUAL_FUND,
  STOCK: UI_COPY.INVESTMENTS.ASSET_CLASS_DISPLAY.STOCK,
  FIXED_DEPOSIT: UI_COPY.INVESTMENTS.ASSET_CLASS_DISPLAY.FIXED_DEPOSIT,
  GOLD: UI_COPY.INVESTMENTS.ASSET_CLASS_DISPLAY.GOLD,
  EPF: UI_COPY.INVESTMENTS.ASSET_CLASS_DISPLAY.EPF,
  PPF: UI_COPY.INVESTMENTS.ASSET_CLASS_DISPLAY.PPF,
  REAL_ESTATE: UI_COPY.INVESTMENTS.ASSET_CLASS_DISPLAY.REAL_ESTATE,
  CRYPTO: UI_COPY.INVESTMENTS.ASSET_CLASS_DISPLAY.CRYPTO,
  OTHER: UI_COPY.INVESTMENTS.ASSET_CLASS_DISPLAY.OTHER,
};

export function InvestmentsPage() {
  const { isReadOnly } = useWorkspace();
  const { data: rawInvestments } = useInvestments();
  // Guard against non-array during hydration
  const investments: Investment[] = useMemo(
    () =>
      rawInvestments && Array.isArray(rawInvestments.investments) ? rawInvestments.investments : [],
    [rawInvestments],
  );

  const totalValue = useMemo(
    () => investments.reduce((s, a) => s + (a.currentValue ?? 0), 0),
    [investments],
  );

  const totalInvested = useMemo(
    () => investments.reduce((s, a) => s + (a.investedAmount ?? 0), 0),
    [investments],
  );

  const unrealisedPL = totalValue - totalInvested;

  const pieData = useMemo(
    () =>
      investments.map((i) => ({
        name: ASSET_CLASS_LABELS[i.assetClass] ?? i.assetClass,
        value: i.currentValue ?? 0,
      })),
    [investments],
  );

  // Group by asset class for allocation breakdown
  const allocationByClass = useMemo(() => {
    const grouped: Record<string, number> = {};
    investments.forEach((i) => {
      const label = ASSET_CLASS_LABELS[i.assetClass] ?? i.assetClass;
      grouped[label] = (grouped[label] ?? 0) + (i.currentValue ?? 0);
    });
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [investments]);

  const columns = useMemo(() => {
    const cols = [
      {
        header: UI_COPY.INVESTMENTS.ASSET,
        accessor: (a: Investment) => (
          <div className="fin-ai-table-cell--asset">
            <Text className="fn-asset-name">{a.name}</Text>
            <Text className="fn-asset-class">{ASSET_CLASS_LABELS[a.assetClass]}</Text>
          </div>
        ),
        className: "fin-ai-table-cell--asset",
      },
      {
        header: UI_COPY.INVESTMENTS.INVESTED,
        accessor: (a: Investment) => <PrivacyMoney value={a.investedAmount ?? 0} />,
        className: "fin-ai-table-cell--right fin-ai-table-cell--nowrap",
      },
      {
        header: UI_COPY.INVESTMENTS.CURRENT_VALUE,
        accessor: (a: Investment) => <PrivacyMoney value={a.currentValue ?? 0} />,
        className: "fin-ai-table-cell--right fin-ai-table-cell--nowrap",
      },
      {
        header: UI_COPY.INVESTMENTS.PL,
        accessor: (a: Investment) => {
          const pl = (a.currentValue ?? 0) - (a.investedAmount ?? 0);
          const pct = a.investedAmount > 0 ? ((pl / a.investedAmount) * 100).toFixed(1) : "0.0";
          return (
            <span
              className={cn(
                "fin-ai-table-cell--number fin-ai-table-cell--nowrap",
                pl >= 0 ? "fin-ai-table-cell--positive" : "fin-ai-table-cell--negative",
              )}
            >
              {pl >= 0 ? "+" : ""}
              {pct}%
            </span>
          );
        },
        className: "fin-ai-table-cell--right fin-ai-table-cell--nowrap",
      },
      {
        header: UI_COPY.INVESTMENTS.ACTIONS,
        accessor: (a: Investment) => (
          <div className="fn-table-actions-cell">
            <UpdateInvestmentValueDialog
              investment={a}
              trigger={
                <Button
                  variant="ghost"
                  size="sm"
                  className="fn-investment-update-btn"
                  title={UI_COPY.INVESTMENTS.UPDATE_MARKET_VALUE}
                >
                  <Pencil className="fn-icon-sm" />
                </Button>
              }
            />
          </div>
        ),
        className: "fin-ai-table-cell--right fin-ai-table-cell--nowrap",
      },
    ];
    return isReadOnly ? cols.filter((c) => c.header !== UI_COPY.INVESTMENTS.ACTIONS) : cols;
  }, [isReadOnly]);

  return (
    <PageContainer>
      <PageHeader
        title={UI_COPY.INVESTMENTS.PAGE_TITLE}
        description={UI_COPY.INVESTMENTS.PAGE_DESCRIPTION}
        actions={
          isReadOnly ? undefined : (
            <InvestmentDialog
              trigger={
                <Button size="sm" className="fn-header-action-btn">
                  <Plus className="fn-icon-md" /> {UI_COPY.INVESTMENTS.TRACK_INVESTMENT}
                </Button>
              }
            />
          )
        }
      />

      <Show when={isReadOnly}>
        <ReadOnlyWorkspaceBanner />
      </Show>

      <section className="fn-investments-stats-grid">
        <StatCard
          label={UI_COPY.INVESTMENTS.TOTAL_VALUE}
          value={<PrivacyMoney value={totalValue} />}
          hint={UI_COPY.INVESTMENTS.CURRENT_MARKET_HINT}
        />
        <StatCard
          label={UI_COPY.INVESTMENTS.TOTAL_INVESTED}
          value={<PrivacyMoney value={totalInvested} />}
          hint={UI_COPY.INVESTMENTS.PRINCIPAL_HINT}
        />
        <StatCard
          label={UI_COPY.INVESTMENTS.UNREALISED_PL}
          value={<PrivacyMoney value={Math.abs(unrealisedPL)} />}
          trend={
            unrealisedPL >= 0
              ? { value: UI_COPY.INVESTMENTS.GAIN, kind: "up" }
              : { value: UI_COPY.INVESTMENTS.LOSS, kind: "down" }
          }
          hint={UI_COPY.INVESTMENTS.CURRENT_RETURN_HINT}
        />
      </section>

      <section className="fn-investments-main-grid">
        <ContentCard>
          <SectionHeader title={UI_COPY.INVESTMENTS.ASSET_ALLOCATION} />
          <CategoryPie data={pieData} />
          <ul className="fn-investments-allocation-list">
            {allocationByClass.map((a, i) => (
              <li key={a.name} className="fn-investments-allocation-item">
                <span className="fn-investments-allocation-label">
                  <span
                    className="fn-investments-allocation-dot"
                    style={{
                      background: CHART_COLORS[i % CHART_COLORS.length],
                    }}
                  />
                  {a.name}
                </span>
                <span className="fn-investments-allocation-value">
                  {totalValue > 0 ? `${((a.value / totalValue) * 100).toFixed(1)}%` : "0%"}
                </span>
              </li>
            ))}
          </ul>
        </ContentCard>

        <div className="fn-investments-table-wrap">
          <DataTable data={investments} columns={columns} rowKey={(inv: Investment) => inv.id} />
        </div>
      </section>
    </PageContainer>
  );
}
