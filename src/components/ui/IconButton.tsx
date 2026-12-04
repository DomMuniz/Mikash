import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

type IconButtonVariant = "ghost" | "outline";

const variants: Record<IconButtonVariant, string> = {
  ghost: "text-foreground hover:bg-background disabled:text-muted disabled:hover:bg-transparent",
  outline:
    "border border-line text-muted hover:bg-background hover:text-foreground disabled:hover:bg-transparent disabled:hover:text-muted",
};

interface IconButtonProps
  extends Omit<ComponentPropsWithoutRef<"button">, "aria-label" | "children"> {
  /** Nome acessível do botão (obrigatório, pois não há texto visível). */
  label: string;
  variant?: IconButtonVariant;
  children: ReactNode;
}

export function IconButton({
  label,
  variant = "ghost",
  type = "button",
  title,
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={title ?? label}
      className={cn(
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition-colors disabled:cursor-not-allowed",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}