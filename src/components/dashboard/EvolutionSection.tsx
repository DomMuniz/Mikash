import { Card, CardHeader } from "@/components/ui/Card";
import { EvolutionChart } from "@/components/charts/EvolutionChart";
import type { MonthlyEvolution } from "@/types/finance";
import { EvolutionTable } from "./EvolutionTable";

interface EvolutionSectionProps {
  data: MonthlyEvolution[];
  className?: string;
}

export function EvolutionSection({ data, className }: EvolutionSectionProps) {
  return (
    <Card as="section" className={className}>
      <CardHeader
        title="Evolução financeira"
        description="Receitas, despesas e saldo acumulado por mês"
      />

      <ul
        aria-label="Legenda do gráfico"
        className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted"
      >
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-3 w-3 rounded-sm bg-chart-1" />
          Receitas
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-3 w-3 rounded-sm bg-expense" />
          Despesas
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-0.5 w-4 bg-foreground" />
          Saldo acumulado
        </li>
      </ul>

      <div className="mt-4">
        <EvolutionChart data={data} />
      </div>

      <EvolutionTable data={data} />
    </Card>
  );
}