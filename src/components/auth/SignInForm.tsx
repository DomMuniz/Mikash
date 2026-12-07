"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { initialAuthFormState } from "@/lib/auth-form";
import { signInAction } from "@/server/actions/auth";

export function SignInForm() {
  const [state, formAction, isPending] = useActionState(
    signInAction,
    initialAuthFormState,
  );

  return (
    <form action={formAction} noValidate className="space-y-4">
      {state.errors?.form ? (
        <p
          role="alert"
          className="rounded-lg bg-expense-soft px-3 py-2 text-sm font-medium text-expense"
        >
          {state.errors.form[0]}
        </p>
      ) : null}

      <TextField
        label="E-mail"
        name="email"
        type="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        required
        defaultValue={state.values?.email}
        error={state.errors?.email?.[0]}
      />
      <TextField
        label="Senha"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={state.errors?.password?.[0]}
      />

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  );
}