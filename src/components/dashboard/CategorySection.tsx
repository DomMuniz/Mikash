import { CategoryDonutChart } from "@/components/charts/CategoryDonutChart";
import { chartBgClasses } from "@/components/charts/chart-colors";
import { Card, CardHeader } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { buildCategorySlices } from "@/lib/category-breakdown";
import { formatCurrency, formatMonth, formatPercent } from "@/lib/format";
import type { Category, CategoryExpense } from "@/types/finance";

interface CategorySectionProps {
  expenses: CategoryExpense[];
  categories: Category[];
  /** Mês de referência no formato "AAAA-MM". */
  period: string;
  className?: string;
}

export function CategorySection({
  expenses,
  categories,
  period,
  className,
}: CategorySectionProps) {
  const { slices, total } = buildCategorySlices(expenses, categories);

  return (
    <Card as="section" className={className}>
      <CardHeader
        title="Despesas por categoria"
        description={`Distribuição em ${formatMonth(period, "long")}`}
      />

      {slices.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Sem despesas no período.</p>
      ) : (
        <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:justify-center lg:flex-col">
          <CategoryDonutChart slices={slices} total={total} />

          <ul
            aria-label="Legenda das categorias"
            className="w-full space-y-3 sm:w-auto sm:flex-1 lg:w-full"
          >
            {slices.map((slice) => (
              <li key={slice.id} className="flex items-start gap-3 text-sm">
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-1 h-3 w-3 shrink-0 rounded-sm",
                    chartBgClasses[slice.colorIndex - 1],
                  )}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{slice.name}</p>
                  {slice.includes ? (
                    <p className="text-xs text-muted">
                      Inclui: {slice.includes.join(", ")}
                    </p>
                  ) : null}
                </div>
                <div className="text-right">
                  <p className="font-semibold tabular-nums">
                    {formatCurrency(slice.amount)}
                  </p>
                  <p className="text-xs text-muted tabular-nums">
                    {formatPercent(slice.fraction)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}