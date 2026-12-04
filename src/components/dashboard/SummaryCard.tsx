import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { formatCurrency, formatSignedPercent } from "@/lib/format";
import type { Cents } from "@/types/finance";

type SummaryTone = "balance" | "income" | "expense";

const toneStyles: Record<SummaryTone, string> = {
  balance: "bg-primary-100 text-primary-800",
  income: "bg-income-soft text-income",
  expense: "bg-expense-soft text-expense",
};

interface Trend {
  /** Variação como fração (0.049 = +4,9%). */
  fraction: number;
  /** Em despesas, uma queda é favorável. */
  lowerIsBetter?: boolean;
}

/** Verde = favorável, vermelho = desfavorável, neutro = sem variação. */
function trendVariant({
  fraction,
  lowerIsBetter = false,
}: Trend): "neutral" | "income" | "expense" {
  if (fraction === 0) return "neutral";
  const isFavorable = fraction > 0 !== lowerIsBetter;
  return isFavorable ? "income" : "expense";
}

interface SummaryCardProps {
  label: string;
  value: Cents;
  tone: SummaryTone;
  icon: ReactNode;
  description?: string;
  trend?: Trend;
  className?: string;
}

export function SummaryCard({
  label,
  value,
  tone,
  icon,
  description,
  trend,
  className,
}: SummaryCardProps) {
  return (
    <Card as="article" className={className}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-medium text-muted">{label}</h3>
        <span
          aria-hidden="true"
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            toneStyles[tone],
          )}
        >
          {icon}
        </span>
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
        {formatCurrency(value)}
      </p>

      {trend ? (
        <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
          <Badge variant={trendVariant(trend)}>
            {formatSignedPercent(trend.fraction)}
          </Badge>
          vs. mês anterior
        </p>
      ) : null}

      {description ? (
        <p className="mt-3 text-xs text-muted">{description}</p>
      ) : null}
    </Card>
  );
}