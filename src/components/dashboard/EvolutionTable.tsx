import { formatCurrency, formatMonth } from "@/lib/format";
import type { MonthlyEvolution } from "@/types/finance";

export function EvolutionTable({ data }: { data: MonthlyEvolution[] }) {
  return (
    <details className="mt-4 border-t border-line pt-4">
      <summary className="cursor-pointer rounded-lg text-sm font-semibold text-primary-800">
        Ver dados em tabela
      </summary>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[420px] text-sm">
          <caption className="sr-only">
            Receitas, despesas e saldo acumulado por mês (dados demonstrativos)
          </caption>
          <thead>
            <tr className="border-b border-line text-muted">
              <th scope="col" className="py-2 pr-3 text-left font-medium">
                Mês
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                Receitas
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                Despesas
              </th>
              <th scope="col" className="py-2 pl-3 text-right font-medium">
                Saldo acumulado
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.month} className="border-b border-line last:border-0">
                <th scope="row" className="py-2 pr-3 text-left font-medium">
                  {formatMonth(item.month, "long")}
                </th>
                <td className="px-3 py-2 text-right tabular-nums">
                  {formatCurrency(item.income)}
                </td>
                <td className="px-3 py-2 text-right tabular-nums">
                  {formatCurrency(item.expense)}
                </td>
                <td className="py-2 pl-3 text-right tabular-nums">
                  {formatCurrency(item.balance)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}