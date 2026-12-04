import { formatDate } from "@/lib/format";
import type { TransactionRow } from "@/lib/transactions";
import { TransactionAmount, TransactionIcon } from "./TransactionParts";

export function TransactionList({ rows }: { rows: TransactionRow[] }) {
  return (
    <ul className="divide-y divide-line border-t border-line md:hidden">
      {rows.map((row) => (
        <li key={row.id} className="flex items-center gap-3 px-5 py-3">
          <TransactionIcon type={row.type} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">{row.description}</p>
            <p className="text-xs text-muted">
              {row.categoryName} ·{" "}
              <time dateTime={row.date}>{formatDate(row.date)}</time>
            </p>
          </div>
          <TransactionAmount transaction={row} />
        </li>
      ))}
    </ul>
  );
}