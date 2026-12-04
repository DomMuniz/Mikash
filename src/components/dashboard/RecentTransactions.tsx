import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { getRecentTransactions } from "@/lib/transactions";
import type { Category, Transaction } from "@/types/finance";
import { TransactionList } from "./TransactionList";
import { TransactionTable } from "./TransactionTable";

interface RecentTransactionsProps {
  transactions: Transaction[];
  categories: Category[];
  limit?: number;
  className?: string;
}

export function RecentTransactions({
  transactions,
  categories,
  limit,
  className,
}: RecentTransactionsProps) {
  const rows = getRecentTransactions(transactions, categories, limit);

  return (
    <Card as="section" padding="none" className={className}>
      <div className="px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
        <CardHeader
          title="Movimentações recentes"
          description="Entradas e saídas mais recentes"
          action={
            <Button
              variant="ghost"
              size="sm"
              disabled
              title="Disponível em breve"
            >
              Ver todas
            </Button>
          }
        />
      </div>

      {rows.length === 0 ? (
        <p className="border-t border-line px-5 py-6 text-sm text-muted sm:px-6">
          Nenhuma movimentação para exibir.
        </p>
      ) : (
        <>
          <TransactionList rows={rows} />
          <TransactionTable rows={rows} />
        </>
      )}
    </Card>
  );
}