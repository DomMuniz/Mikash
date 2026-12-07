"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { initialAuthFormState } from "@/lib/auth-form";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth-rules";
import { signUpAction } from "@/server/actions/auth";

export function SignUpForm() {
  const [state, formAction, isPending] = useActionState(
    signUpAction,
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
        label="Nome"
        name="name"
        autoComplete="name"
        required
        defaultValue={state.values?.name}
        error={state.errors?.name?.[0]}
      />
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
        autoComplete="new-password"
        required
        hint={`Mínimo de ${PASSWORD_MIN_LENGTH} caracteres.`}
        error={state.errors?.password?.[0]}
      />
      <TextField
        label="Confirmar senha"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        error={state.errors?.confirmPassword?.[0]}
      />

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "Criando conta…" : "Criar conta"}
      </Button>
    </form>
  );
}