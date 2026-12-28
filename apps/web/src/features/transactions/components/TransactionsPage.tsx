"use client";

import { useState, useMemo, useCallback } from "react";
import { Plus, X } from "lucide-react";
import {
  Button,
  DataTable,
  FilterChips,
  PageHeader,
  SearchBar,
  TablePageContainer,
  Text,
} from "@fin-ai/ui";
import { TransactionFilterInput } from "@fin-ai/validation";
import { TransactionType } from "@fin-ai/shared-types";
import { format } from "date-fns";
import { useCategories } from "@/features/categories/api";
import { useAccounts } from "@/features/accounts/api";
import { DateRangeFilter } from "@/components/DateRangeFilter";
import { ReadOnlyWorkspaceBanner } from "@/components";

import { useTransactions, useDeleteTransaction } from "../api";
import { TransactionDialog } from "./TransactionDialog";
import { getTransactionColumns } from "./TransactionColumns";
import { TransactionFiltersPopover } from "./TransactionFiltersPopover";
import { UI_COPY } from "@/lib/ui-copy";
import { useWorkspace } from "@/providers";

const chips = [...UI_COPY.TRANSACTIONS.FILTER_CHIPS];

export function TransactionsPage() {
  const { isReadOnly } = useWorkspace();
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [accountId, setAccountId] = useState("all");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [dateRange, setDateRange] = useState<{ startDate?: Date; endDate?: Date }>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const { data: categories = [] } = useCategories();
  const { data: accounts = [] } = useAccounts();

  const queryFilter = useMemo(() => {
    const filter: TransactionFilterInput = {
      page,
      pageSize,
      sortOrder: "desc",
    };
    if (search) filter.search = search;
    if (selectedFilter === "Income") filter.type = TransactionType.INCOME;
    if (selectedFilter === "Expenses") filter.type = TransactionType.EXPENSE;
    if (selectedFilter === "Transfer") filter.type = TransactionType.TRANSFER;
    if (selectedFilter === "Investments") filter.type = TransactionType.INVESTMENT;
    if (selectedFilter === "Goals") filter.type = TransactionType.GOAL;
    if (categoryId !== "all") filter.category = categoryId;
    if (accountId !== "all") filter.account = accountId;
    if (dateRange.startDate) filter.dateFrom = format(dateRange.startDate, "yyyy-MM-dd");
    if (dateRange.endDate) filter.dateTo = format(dateRange.endDate, "yyyy-MM-dd");
    if (minAmount && !Number.isNaN(Number(minAmount))) filter.minAmount = Number(minAmount);
    if (maxAmount && !Number.isNaN(Number(maxAmount))) filter.maxAmount = Number(maxAmount);
    return filter;
  }, [
    selectedFilter,
    search,
    categoryId,
    accountId,
    minAmount,
    maxAmount,
    dateRange,
    page,
    pageSize,
  ]);

  const { data: response, isLoading } = useTransactions(queryFilter);
  const deleteTransaction = useDeleteTransaction();

  const activeFilterCount =
    (categoryId !== "all" ? 1 : 0) +
    (accountId !== "all" ? 1 : 0) +
    (minAmount ? 1 : 0) +
    (maxAmount ? 1 : 0);

  const clearFilters = useCallback(() => {
    setCategoryId("all");
    setAccountId("all");
    setMinAmount("");
    setMaxAmount("");
    setPage(1);
  }, []);

  const transactionsList = response?.items ?? [];

  const handleDelete = useCallback(
    (id: string) => {
      if (isReadOnly) return;
      deleteTransaction.mutate(id);
    },
    [deleteTransaction, isReadOnly],
  );

  const columns = useMemo(
    () => getTransactionColumns(handleDelete, isReadOnly),
    [handleDelete, isReadOnly],
  );

  return (
    <TablePageContainer
      header={
        <>
          <PageHeader
            title={UI_COPY.TRANSACTIONS.PAGE_TITLE}
            description={UI_COPY.TRANSACTIONS.PAGE_DESCRIPTION}
            actions={
              isReadOnly ? undefined : (
                <TransactionDialog
                  trigger={
                    <Button size="sm" className="fn-action-btn-with-icon">
                      <Plus className="fn-action-icon" /> {UI_COPY.TRANSACTIONS.ADD_TRANSACTION}
                    </Button>
                  }
                />
              )
            }
          />

          {isReadOnly && <ReadOnlyWorkspaceBanner />}

          {/* Filter toolbar */}
          <div className="fn-transactions-toolbar">
            <div className="fn-toolbar-search-wrap">
              <SearchBar
                placeholder={UI_COPY.TRANSACTIONS.SEARCH_PLACEHOLDER}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="fn-search-input--with-clear"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="fn-toolbar-search-clear"
                >
                  <X className="fn-notifications-action-icon" />
                </button>
              ) : null}
            </div>

            <div className="fn-toolbar-actions">
              <DateRangeFilter
                onRangeChange={(range) => {
                  setDateRange(range);
                  setPage(1);
                }}
              />
              <TransactionFiltersPopover
                categories={categories}
                accounts={accounts}
                categoryId={categoryId}
                setCategoryId={(val) => {
                  setCategoryId(val);
                  setPage(1);
                }}
                accountId={accountId}
                setAccountId={(val) => {
                  setAccountId(val);
                  setPage(1);
                }}
                minAmount={minAmount}
                setMinAmount={(val) => {
                  setMinAmount(val);
                  setPage(1);
                }}
                maxAmount={maxAmount}
                setMaxAmount={(val) => {
                  setMaxAmount(val);
                  setPage(1);
                }}
                activeFilterCount={activeFilterCount}
                clearFilters={clearFilters}
              />
            </div>

            <div className="fn-toolbar-chips-wrap">
              <FilterChips
                options={chips}
                selected={selectedFilter}
                onChange={(val) => {
                  setSelectedFilter(val);
                  setPage(1);
                }}
              />
            </div>
          </div>
        </>
      }
    >
      {isLoading ? (
        <div className="fn-table-empty-state">
          <Text className="fn-table-empty-text">{UI_COPY.TRANSACTIONS.LOADING}</Text>
        </div>
      ) : transactionsList.length === 0 ? (
        <div className="fn-table-empty-state">
          <Text className="fn-table-empty-text">{UI_COPY.TRANSACTIONS.EMPTY}</Text>
        </div>
      ) : (
        <DataTable
          fillViewport
          tableClassName="fn-transactions-table"
          data={transactionsList}
          columns={columns}
          rowKey={(t) => t.id}
          pagination={
            response
              ? {
                  currentPage: response.page,
                  totalPages: response.totalPages,
                  pageSize: response.limit || pageSize,
                  totalItems: response.total,
                  onPageChange: (newPage) => setPage(newPage),
                  onPageSizeChange: (newPageSize) => {
                    setPageSize(newPageSize);
                    setPage(1);
                  },
                }
              : undefined
          }
        />
      )}
    </TablePageContainer>
  );
}
