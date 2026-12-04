import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  WalletIcon,
} from "@/components/ui/icons";
import { formatMonth } from "@/lib/format";
import type { Cents, DashboardSummary } from "@/types/finance";
import { SummaryCard } from "./SummaryCard";

/** Variação em relação ao período anterior, como fração arredondada a 0,1% (0.049 = +4,9%). */
function calculateVariation(
  current: Cents,
  previous: Cents,
): number | undefined {
  if (previous === 0) return undefined;
  return Math.round((current / previous - 1) * 1000) / 1000;
}

export function SummaryCards({ summary }: { summary: DashboardSummary }) {
  const monthLabel = formatMonth(summary.period, "long");
  const incomeVariation = calculateVariation(summary.income, summary.previousIncome);
  const expenseVariation = calculateVariation(summary.expense, summary.previousExpense);

  return (
    <section aria-labelledby="resumo-financeiro">
      <h2 id="resumo-financeiro" className="sr-only">
        Resumo financeiro de {monthLabel}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard
          className="sm:col-span-2 xl:col-span-1"
          label="Saldo"
          value={summary.balance}
          tone="balance"
          icon={<WalletIcon className="h-5 w-5" />}
          description={`Acumulado até ${monthLabel}`}
        />
        <SummaryCard
          label="Receitas"
          value={summary.income}
          tone="income"
          icon={<ArrowDownLeftIcon className="h-5 w-5" />}
          trend={
            incomeVariation === undefined ? undefined : { fraction: incomeVariation }
          }
        />
        <SummaryCard
          label="Despesas"
          value={summary.expense}
          tone="expense"
          icon={<ArrowUpRightIcon className="h-5 w-5" />}
          trend={
            expenseVariation === undefined
              ? undefined
              : { fraction: expenseVariation, lowerIsBetter: true }
          }
        />
      </div>
    </section>
  );
}