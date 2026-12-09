import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { buttonStyles, type ButtonSize, type ButtonVariant } from "./Button";

interface ButtonLinkProps extends ComponentPropsWithoutRef<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/** Link de navegação com a aparência de um botão. */
export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonStyles({ variant, size, className })} {...props} />
  );
}