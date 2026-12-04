import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

type CardElement = "div" | "section" | "article";

interface CardProps extends ComponentPropsWithoutRef<"div"> {
  as?: CardElement;
  padding?: "none" | "md";
}

export function Card({
  as = "div",
  padding = "md",
  className,
  ...props
}: CardProps) {
  const Component: CardElement = as;

  return (
    <Component
      className={cn(
        "rounded-card border border-line bg-surface shadow-card",
        padding === "md" && "p-5 sm:p-6",
        className,
      )}
      {...props}
    />
  );
}

interface CardHeaderProps {
  title: string;
  description?: string;
  /** Elemento opcional à direita (botão, badge...). */
  action?: ReactNode;
  /** Nível do título; use 2 para seções da página e 3 para subseções. */
  headingLevel?: 2 | 3;
}

export function CardHeader({
  title,
  description,
  action,
  headingLevel = 2,
}: CardHeaderProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <Heading className="text-base font-semibold">{title}</Heading>
        {description ? (
          <p className="mt-0.5 text-sm text-muted">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}