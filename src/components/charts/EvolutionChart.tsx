"use client";

import { useEffect, useRef, useState } from "react";
import { niceScale } from "@/lib/chart";
import {
  formatCompactCurrency,
  formatCurrency,
  formatMonth,
} from "@/lib/format";
import type { MonthlyEvolution } from "@/types/finance";

const MARGIN = { top: 12, right: 8, bottom: 28, left: 60 };
const MIN_WIDTH = 260;

function tooltipText(item: MonthlyEvolution): string {
  return `${formatMonth(item.month, "long")}: receitas ${formatCurrency(item.income)}, despesas ${formatCurrency(item.expense)}, saldo ${formatCurrency(item.balance)}`;
}

/** Barras (receitas e despesas) e linha (saldo acumulado). Assume valores ≥ 0. */
export function EvolutionChart({ data }: { data: MonthlyEvolution[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  // null = ainda não medido (servidor e primeiro render): mostra só um espaço reservado.
  const [measuredWidth, setMeasuredWidth] = useState<number | null>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      setMeasuredWidth(Math.round(entry.contentRect.width));
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  if (data.length === 0) return null;

  const first = data[0];
  const last = data[data.length - 1];
  const summary = `Gráfico de barras e linha com receitas, despesas e saldo acumulado, de ${formatMonth(first.month, "long")} a ${formatMonth(last.month, "long")}. Os valores completos estão na tabela logo abaixo.`;

  return (
    <div ref={containerRef} className="w-full">
      {measuredWidth === null ? (
        <div className="h-60" />
      ) : (
        <Chart
          data={data}
          width={Math.max(measuredWidth, MIN_WIDTH)}
          summary={summary}
        />
      )}
    </div>
  );
}

interface ChartProps {
  data: MonthlyEvolution[];
  width: number;
  summary: string;
}

function Chart({ data, width, summary }: ChartProps) {
  const height = width < 480 ? 240 : 300;
  const plotWidth = width - MARGIN.left - MARGIN.right;
  const plotHeight = height - MARGIN.top - MARGIN.bottom;

  const maxValue = Math.max(
    ...data.flatMap((item) => [item.income, item.expense, item.balance]),
  );
  const { max: top, ticks } = niceScale(maxValue);

  const bandWidth = plotWidth / data.length;
  const barWidth = Math.min(18, bandWidth * 0.3);
  const baseY = MARGIN.top + plotHeight;

  const yFor = (value: number) => baseY - (value / top) * plotHeight;
  const centerX = (index: number) =>
    MARGIN.left + bandWidth * index + bandWidth / 2;

  const linePoints = data
    .map((item, index) => `${centerX(index)},${yFor(item.balance)}`)
    .join(" ");

  return (
    <svg
      role="img"
      aria-label={summary}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="block"
    >
      {/* Grade horizontal e rótulos do eixo Y */}
      {ticks.map((tick) => {
        const y = yFor(tick);
        return (
          <g key={tick}>
            <line
              x1={MARGIN.left}
              x2={width - MARGIN.right}
              y1={y}
              y2={y}
              className={tick === 0 ? "stroke-line-strong" : "stroke-line"}
            />
            <text
              x={MARGIN.left - 8}
              y={y}
              dy="0.35em"
              textAnchor="end"
              fontSize={12}
              className="fill-muted"
            >
              {formatCompactCurrency(tick)}
            </text>
          </g>
        );
      })}

      {/* Barras de receitas e despesas + rótulo do mês */}
      {data.map((item, index) => {
        const cx = centerX(index);
        const incomeHeight = baseY - yFor(item.income);
        const expenseHeight = baseY - yFor(item.expense);

        return (
          <g key={item.month}>
            <title>{tooltipText(item)}</title>
            <rect
              x={cx - barWidth - 1}
              y={yFor(item.income)}
              width={barWidth}
              height={incomeHeight}
              rx={2}
              className="fill-chart-1"
            />
            <rect
              x={cx + 1}
              y={yFor(item.expense)}
              width={barWidth}
              height={expenseHeight}
              rx={2}
              className="fill-expense"
            />
            <text
              x={cx}
              y={height - 8}
              textAnchor="middle"
              fontSize={12}
              className="fill-muted"
            >
              {formatMonth(item.month)}
            </text>
          </g>
        );
      })}

      {/* Linha do saldo acumulado */}
      <polyline
        points={linePoints}
        fill="none"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
        className="stroke-foreground"
      />
      {data.map((item, index) => (
        <circle
          key={item.month}
          cx={centerX(index)}
          cy={yFor(item.balance)}
          r={4}
          strokeWidth={2}
          className="fill-surface stroke-foreground"
        >
          <title>{tooltipText(item)}</title>
        </circle>
      ))}
    </svg>
  );
}