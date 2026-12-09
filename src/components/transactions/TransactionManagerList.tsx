import {
  TransactionAmount,
  TransactionIcon,
} from "@/components/dashboard/TransactionParts";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { formatCurrency, formatDate } from "@/lib/format";
import type { TransactionRow } from "@/lib/transactions";
import { deleteTransactionAction } from "@/server/actions/transactions";

export function TransactionManagerList({ rows }: { rows: TransactionRow[] }) {
  return (
    <ul className="divide-y divide-line border-t border-line">
      {rows.map((row) => (
        <li
          key={row.id}
          className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 sm:px-6"
        >
          <TransactionIcon type={row.type} />

          <div className="min-w-0 flex-1 basis-48">
            <p className="text-sm font-medium">{row.description}</p>
            <p className="text-xs text-muted">
              {row.categoryName} ·{" "}
              <time dateTime={row.date}>{formatDate(row.date, "long")}</time>
            </p>
          </div>

          <TransactionAmount transaction={row} />

          <div className="flex items-center gap-1">
            <ButtonLink
              href={`/movimentacoes/${row.id}/editar`}
              variant="ghost"
              size="sm"
              aria-label={`Editar ${row.description}`}
            >
              Editar
            </ButtonLink>
            <ConfirmDialog
              triggerLabel="Excluir"
              triggerAriaLabel={`Excluir ${row.description}`}
              title="Excluir movimentação?"
              description={`"${row.description}", no valor de ${formatCurrency(row.amount)}. Esta ação não pode ser desfeita.`}
              confirmLabel="Excluir"
              pendingLabel="Excluindo…"
              action={deleteTransactionAction}
              fields={{ id: row.id }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}