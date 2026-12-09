"use client";

import { useActionState, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import type { FormState } from "@/lib/form-state";

interface ConfirmDialogProps {
  /** Texto visível do botão que abre o diálogo. */
  triggerLabel: string;
  /** Nome acessível completo do botão (ex.: "Excluir categoria Moradia"). */
  triggerAriaLabel: string;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  pendingLabel: string;
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  /** Campos enviados junto com a confirmação (ex.: o id do registro). */
  fields: Record<string, string>;
}

export function ConfirmDialog({
  triggerLabel,
  triggerAriaLabel,
  title,
  description,
  confirmLabel,
  pendingLabel,
  action,
  fields,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, formAction, isPending] = useActionState(action, {});

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        aria-label={triggerAriaLabel}
        onClick={() => dialogRef.current?.showModal()}
      >
        {triggerLabel}
      </Button>

      {/* m-auto é necessário: o reset do Tailwind zera a margem que centraliza o <dialog>. */}
      <dialog
        ref={dialogRef}
        aria-label={title}
        onClick={(event) => {
          // Clique no fundo escurecido (o próprio <dialog>) fecha o diálogo.
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-card border border-line bg-surface p-0 text-foreground shadow-xl backdrop:bg-foreground/40"
      >
        <form action={formAction} className="space-y-4 p-6">
          <h2 className="text-lg font-semibold">{title}</h2>
          <div className="text-sm text-muted">{description}</div>

          {Object.entries(fields).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}

          {state.errors?.form ? (
            <p
              role="alert"
              className="rounded-lg bg-expense-soft px-3 py-2 text-sm font-medium text-expense"
            >
              {state.errors.form[0]}
            </p>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => dialogRef.current?.close()}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="danger" disabled={isPending}>
              {isPending ? pendingLabel : confirmLabel}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}