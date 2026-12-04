import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/format";
import type { TransactionRow } from "@/lib/transactions";
import { TransactionAmount, TransactionIcon } from "./TransactionParts";

export function TransactionTable({ rows }: { rows: TransactionRow[] }) {
  return (
    <div className="hidden border-t border-line md:block">
      <table className="w-full text-sm">
        <caption className="sr-only">
          Movimentações recentes (dados demonstrativos)
        </caption>
        <thead>
          <tr className="border-b border-line text-muted">
            <th scope="col" className="py-3 pl-6 pr-3 text-left font-medium">
              Descrição
            </th>
            <th scope="col" className="px-3 py-3 text-left font-medium">
              Categoria
            </th>
            <th scope="col" className="px-3 py-3 text-left font-medium">
              Data
            </th>
            <th scope="col" className="py-3 pl-3 pr-6 text-right font-medium">
              Valor
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-line last:border-0">
              <th scope="row" className="py-3 pl-6 pr-3 text-left font-medium">
                <div className="flex items-center gap-3">
                  <TransactionIcon type={row.type} />
                  {row.description}
                </div>
              </th>
              <td className="px-3 py-3">
                <Badge>{row.categoryName}</Badge>
              </td>
              <td className="px-3 py-3 text-muted">
                <time dateTime={row.date}>{formatDate(row.date)}</time>
              </td>
              <td className="py-3 pl-3 pr-6 text-right">
                <TransactionAmount transaction={row} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}