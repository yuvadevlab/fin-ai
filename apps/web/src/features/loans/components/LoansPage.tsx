"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Wallet } from "lucide-react";
import {
  Button,
  ContentCard,
  FormDialog,
  PageContainer,
  PageHeader,
  SectionHeader,
  Show,
  Text,
} from "@fin-ai/ui";
import { LoanType } from "@fin-ai/shared-types";
import { createLoanSchema } from "@fin-ai/validation";
import { EntityEmptyState, ReadOnlyWorkspaceBanner } from "@/components";
import { apiClient } from "@/lib/api-client";
import { API_ROUTES } from "@/lib/routes";
import { UI_COPY } from "@/lib/ui-copy";
import { useWorkspace } from "@/providers";
import { LoanForm } from "./LoanForm";
import { LoanList } from "./LoanList";
import { LoanSummaryCards } from "./LoanSummaryCards";
import {
  INITIAL_LOAN_FORM_VALUES,
  type CreateLoanPayload,
  type LoanFormValues,
  type LoansSummaryResponse,
} from "./loan-types";

export function LoansPage() {
  const queryClient = useQueryClient();
  const { isReadOnly } = useWorkspace();
  const [formOpen, setFormOpen] = useState(false);
  const [formValues, setFormValues] = useState<LoanFormValues>(INITIAL_LOAN_FORM_VALUES);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const { data, isPending, isFetching, isError, refetch } = useQuery({
    queryKey: ["loans"],
    queryFn: () => apiClient.get<LoansSummaryResponse>(API_ROUTES.LOANS),
  });

  const createLoan = useMutation({
    mutationFn: (payload: CreateLoanPayload) => apiClient.post(API_ROUTES.LOANS, payload),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["loans"] }),
  });

  const loans = data?.loans ?? [];
  const loanTypeOptions = Object.values(LoanType);

  const handleFormOpenChange = (open: boolean) => {
    if (open) {
      setFormValues(INITIAL_LOAN_FORM_VALUES);
      setFormErrors({});
      createLoan.reset();
    }
    setFormOpen(open);
  };

  const handleFormChange = (fieldName: string, value: string) => {
    switch (fieldName) {
      case "name":
        setFormValues((previous) => ({ ...previous, name: value }));
        break;
      case "type": {
        const loanType = loanTypeOptions.find((option) => option === value);
        if (!loanType) throw new Error("Unexpected loan type value");
        setFormValues((previous) => ({ ...previous, type: loanType }));
        break;
      }
      case "principalAmount":
        setFormValues((previous) => ({ ...previous, principalAmount: value }));
        break;
      case "interestRateAnnual":
        setFormValues((previous) => ({ ...previous, interestRateAnnual: value }));
        break;
      case "tenureMonths":
        setFormValues((previous) => ({ ...previous, tenureMonths: value }));
        break;
      default:
        throw new Error(`Unexpected loan form field: ${fieldName}`);
    }
    setFormErrors((previous) => {
      const next = { ...previous };
      delete next[fieldName];
      delete next.root;
      return next;
    });
  };

  const handleCreateLoan = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = createLoanSchema.safeParse({
      name: formValues.name,
      type: formValues.type,
      principalAmount: Number(formValues.principalAmount),
      interestRateAnnual: Number(formValues.interestRateAnnual),
      tenureMonths: Number(formValues.tenureMonths),
    });
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const fieldName = issue.path[0];
        if (typeof fieldName === "string") errors[fieldName] = issue.message;
      });
      setFormErrors(errors);
      return;
    }

    try {
      await createLoan.mutateAsync(result.data);
      setFormValues(INITIAL_LOAN_FORM_VALUES);
      setFormErrors({});
      handleFormOpenChange(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : UI_COPY.LOANS.FORM.CREATE_FAILED;
      setFormErrors({ root: message });
    }
  };

  return (
    <PageContainer>
      <PageHeader
        title={UI_COPY.LOANS.PAGE_TITLE}
        description={UI_COPY.LOANS.PAGE_DESCRIPTION}
        actions={
          isReadOnly ? undefined : (
            <Button
              size="sm"
              onClick={() => handleFormOpenChange(true)}
              className="fn-header-action-btn"
            >
              <Plus className="fn-icon-md" aria-hidden="true" />
              {UI_COPY.LOANS.ADD_LOAN}
            </Button>
          )
        }
      />

      <Show when={isReadOnly}>
        <ReadOnlyWorkspaceBanner />
      </Show>

      <LoanSummaryCards data={data} isLoading={isPending} isError={isError} />

      <SectionHeader title={UI_COPY.LOANS.LOAN_LIST_TITLE} />
      {isPending ? (
        <div className="fn-entity-loading-state" role="status" aria-live="polite" aria-busy="true">
          <Text className="fn-entity-loading-text">{UI_COPY.LOANS.LOADING}</Text>
        </div>
      ) : isError ? (
        <ContentCard className="fn-loans-load-error" role="alert">
          <Text>{UI_COPY.LOANS.LOAD_FAILED}</Text>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
            aria-busy={isFetching}
          >
            {isFetching ? UI_COPY.LOANS.RETRYING : UI_COPY.LOANS.RETRY}
          </Button>
        </ContentCard>
      ) : loans.length === 0 ? (
        <EntityEmptyState
          icon={<Wallet className="fn-entity-empty-icon-svg" aria-hidden="true" />}
          title={UI_COPY.LOANS.EMPTY_TITLE}
          description={UI_COPY.LOANS.EMPTY_DESCRIPTION}
          actionLabel={UI_COPY.LOANS.ADD_FIRST_LOAN}
          onAction={() => handleFormOpenChange(true)}
          isReadOnly={isReadOnly}
        />
      ) : (
        <LoanList loans={loans} />
      )}

      {!isReadOnly && (
        <FormDialog
          open={formOpen}
          onOpenChange={handleFormOpenChange}
          title={UI_COPY.LOANS.FORM.TITLE}
          description={UI_COPY.LOANS.FORM.DESCRIPTION}
          submitLabel={UI_COPY.LOANS.FORM.CREATE}
          loading={createLoan.isPending}
          onCancel={() => handleFormOpenChange(false)}
          onSubmit={handleCreateLoan}
        >
          {formErrors.root && (
            <div className="fn-form-banner-error" role="alert">
              {formErrors.root}
            </div>
          )}
          <div className="fn-form-fields-container">
            <LoanForm values={formValues} errors={formErrors} onChange={handleFormChange} />
          </div>
        </FormDialog>
      )}
    </PageContainer>
  );
}
