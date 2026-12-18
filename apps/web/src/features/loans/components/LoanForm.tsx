"use client";

import { FormDialogField, type FormField } from "@fin-ai/ui";
import { LoanType } from "@fin-ai/shared-types";
import { UI_COPY } from "@/lib/ui-copy";
import type { LoanFormValues } from "./loan-types";

const loanTypeOptions = Object.values(LoanType).map((value) => ({
  label: UI_COPY.LOANS.TYPE_LABELS[value],
  value,
}));

const fields: Array<{ key: keyof LoanFormValues; field: FormField }> = [
  {
    key: "name",
    field: {
      type: "text",
      name: "name",
      label: UI_COPY.LOANS.FORM.NAME,
      placeholder: UI_COPY.LOANS.FORM.NAME_PLACEHOLDER,
      autoComplete: "off",
      maxLength: 120,
      required: true,
    },
  },
  {
    key: "type",
    field: {
      type: "select",
      name: "type",
      label: UI_COPY.LOANS.FORM.TYPE,
      options: loanTypeOptions,
      required: true,
    },
  },
  {
    key: "principalAmount",
    field: {
      type: "number",
      name: "principalAmount",
      label: UI_COPY.LOANS.FORM.PRINCIPAL,
      placeholder: UI_COPY.LOANS.FORM.AMOUNT_PLACEHOLDER,
      min: "0.01",
      step: "0.01",
      autoComplete: "off",
      required: true,
    },
  },
  {
    key: "interestRateAnnual",
    field: {
      type: "number",
      name: "interestRateAnnual",
      label: UI_COPY.LOANS.FORM.INTEREST_RATE,
      placeholder: UI_COPY.LOANS.FORM.INTEREST_PLACEHOLDER,
      min: "0",
      max: "100",
      step: "0.01",
      autoComplete: "off",
      required: true,
    },
  },
  {
    key: "tenureMonths",
    field: {
      type: "number",
      name: "tenureMonths",
      label: UI_COPY.LOANS.FORM.TENURE,
      placeholder: UI_COPY.LOANS.FORM.TENURE_PLACEHOLDER,
      min: "1",
      step: "1",
      autoComplete: "off",
      required: true,
    },
  },
];

export interface LoanFormProps {
  values: LoanFormValues;
  errors: Record<string, string>;
  onChange: (name: string, value: string) => void;
}

export function LoanForm({ values, errors, onChange }: LoanFormProps) {
  return (
    <>
      {fields.map(({ key, field }) => (
        <FormDialogField
          key={key}
          field={field}
          value={String(values[key] ?? "")}
          error={errors[key]}
          onChange={onChange}
        />
      ))}
    </>
  );
}
