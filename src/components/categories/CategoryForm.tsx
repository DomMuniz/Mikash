"use client";

import { useActionState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { TextField } from "@/components/ui/TextField";
import { TypeToggle } from "@/components/ui/TypeToggle";
import type { FormState } from "@/lib/form-state";
import { CATEGORY_NAME_MAX_LENGTH } from "@/schemas/category";

type CategoryFormState = FormState<"name" | "type">;

interface CategoryFormProps {
  action: (
    state: CategoryFormState,
    formData: FormData,
  ) => Promise<CategoryFormState>;
  submitLabel: string;
  pendingLabel: string;
  initialName?: string;
  /** Na edição, o tipo é exibido mas não pode ser alterado. */
  lockedType?: "INCOME" | "EXPENSE";
}

export function CategoryForm({
  action,
  submitLabel,
  pendingLabel,
  initialName,
  lockedType,
}: CategoryFormProps) {
  const [state, formAction, isPending] = useActionState(action, {});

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
        label="Nome"
        name="name"
        required
        maxLength={CATEGORY_NAME_MAX_LENGTH}
        autoComplete="off"
        defaultValue={state.values?.name ?? initialName}
        error={state.errors?.name?.[0]}
      />

      {lockedType ? (
        <div>
          <p className="text-sm font-medium">Tipo</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
            <Badge variant={lockedType === "INCOME" ? "income" : "expense"}>
              {lockedType === "INCOME" ? "Receita" : "Despesa"}
            </Badge>
            <span className="text-muted">O tipo não pode ser alterado.</span>
          </p>
        </div>
      ) : (
        <TypeToggle
          name="type"
          label="Tipo"
          defaultValue={state.values?.type}
          error={state.errors?.type?.[0]}
        />
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? pendingLabel : submitLabel}
        </Button>
        <ButtonLink href="/categorias" variant="secondary">
          Cancelar
        </ButtonLink>
      </div>
    </form>
  );
}