"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import type { FormState } from "@/lib/form-state";
import { DESCRIPTION_MAX_LENGTH } from "@/schemas/transaction";
import type { CategoryOption } from "@/types/category";

type TransactionFormState = FormState<
  "description" | "amount" | "date" | "categoryId"
>;

interface TransactionFormProps {
  action: (
    state: TransactionFormState,
    formData: FormData,
  ) => Promise<TransactionFormState>;
  categories: CategoryOption[];
  submitLabel: string;
  pendingLabel: string;
  initial: {
    description: string;
    amount: string;
    date: string;
    categoryId: string;
  };
}

export function TransactionForm({
  action,
  categories,
  submitLabel,
  pendingLabel,
  initial,
}: TransactionFormProps) {
  const [state, formAction, isPending] = useActionState(action, {});

  const expenseCategories = categories.filter((item) => item.type === "EXPENSE");
  const incomeCategories = categories.filter((item) => item.type === "INCOME");

  return (
    <form action={formAction} noValidate className="space-y-5">
      {state.errors?.form ? (
        <p
          role="alert"
          className="rounded-lg bg-expense-soft px-3 py-2 text-sm font-medium text-expense"
        >
          {state.errors.form[0]}
        </p>
      ) : null}

      <TextField
        label="Descrição"
        name="description"
        required
        maxLength={DESCRIPTION_MAX_LENGTH}
        autoComplete="off"
        defaultValue={state.values?.description ?? initial.description}
        error={state.errors?.description?.[0]}
      />

      <TextField
        label="Valor (R$)"
        name="amount"
        required
        inputMode="decimal"
        autoComplete="off"
        placeholder="0,00"
        hint="Use vírgula para os centavos. Exemplo: 1.234,56"
        defaultValue={state.values?.amount ?? initial.amount}
        error={state.errors?.amount?.[0]}
      />

      <TextField
        label="Data"
        name="date"
        type="date"
        required
        defaultValue={state.values?.date ?? initial.date}
        error={state.errors?.date?.[0]}
      />

      <SelectField
        label="Categoria"
        name="categoryId"
        required
        hint="O tipo (receita ou despesa) vem da categoria escolhida."
        defaultValue={state.values?.categoryId ?? initial.categoryId}
        error={state.errors?.categoryId?.[0]}
      >
        <option value="">Selecione…</option>
        <optgroup label="Despesas">
          {expenseCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </optgroup>
        <optgroup label="Receitas">
          {incomeCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </optgroup>
      </SelectField>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? pendingLabel : submitLabel}
        </Button>
        <ButtonLink href="/movimentacoes" variant="secondary">
          Cancelar
        </ButtonLink>
      </div>
    </form>
  );
}