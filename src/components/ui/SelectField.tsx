import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

interface SelectFieldProps
  extends Omit<ComponentPropsWithoutRef<"select">, "id" | "name"> {
  label: string;
  name: string;
  hint?: string;
  error?: string;
}

export function SelectField({
  label,
  name,
  hint,
  error,
  className,
  children,
  ...props
}: SelectFieldProps) {
  const id = `campo-${name}`;
  const hintId = `${id}-dica`;
  const errorId = `${id}-erro`;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "mt-1.5 block h-11 w-full rounded-lg border bg-surface px-3 text-base transition-colors",
          error ? "border-expense" : "border-line-strong",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {hint ? (
        <p id={hintId} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="mt-1.5 text-sm font-medium text-expense">
          {error}
        </p>
      ) : null}
    </div>
  );
}