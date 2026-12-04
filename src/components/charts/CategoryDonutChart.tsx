import { formatCurrency, formatPercent } from "@/lib/format";
import type { CategorySlice } from "@/lib/category-breakdown";
import type { Cents } from "@/types/finance";
import { chartStrokeClasses } from "./chart-colors";

const CENTER = 100;
const RADIUS = 70;
const STROKE_WIDTH = 28;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
/** Folga visual entre fatias, medida ao longo do arco. */
const GAP = 2;

interface CategoryDonutChartProps {
  slices: CategorySlice[];
  total: Cents;
}

export function CategoryDonutChart({ slices, total }: CategoryDonutChartProps) {
  const gap = slices.length > 1 ? GAP : 0;
  const summary = `Gráfico de rosca das despesas por categoria: ${slices
    .map((slice) => `${slice.name} ${formatPercent(slice.fraction)}`)
    .join(", ")}.`;

  return (
    <div className="relative aspect-square w-full max-w-[220px]">
      {/* A rotação faz a primeira fatia começar no topo, e não à direita. */}
      <svg
        role="img"
        aria-label={summary}
        viewBox="0 0 200 200"
        className="h-full w-full -rotate-90"
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE_WIDTH}
          className="stroke-line"
        />
        {slices.map((slice) => {
          const length = slice.fraction * CIRCUMFERENCE;
          const dash = Math.max(length - gap, 0);

          return (
            <circle
              key={slice.id}
              cx={CENTER}
              cy={CENTER}
              r={RADIUS}
              fill="none"
              strokeWidth={STROKE_WIDTH}
              strokeDasharray={`${dash} ${CIRCUMFERENCE - dash}`}
              strokeDashoffset={-(slice.start * CIRCUMFERENCE + gap / 2)}
              className={chartStrokeClasses[slice.colorIndex - 1]}
            >
              <title>{`${slice.name}: ${formatCurrency(slice.amount)} (${formatPercent(slice.fraction)})`}</title>
            </circle>
          );
        })}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xs text-muted">Total</span>
        <span className="text-base font-bold leading-tight tabular-nums">
          {formatCurrency(total)}
        </span>
      </div>
    </div>
  );
}