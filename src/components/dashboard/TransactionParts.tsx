import { ArrowDownLeftIcon, ArrowUpRightIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { formatSignedCurrency } from "@/lib/format";
import { signedAmount } from "@/lib/transactions";
import type { Transaction, TransactionType } from "@/types/finance";

export function TransactionIcon({ type }: { type: TransactionType }) {
  const isIncome = type === "income";
  const Icon = isIncome ? ArrowDownLeftIcon : ArrowUpRightIcon;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
        isIncome ? "bg-income-soft text-income" : "bg-expense-soft text-expense",
      )}
    >
      <Icon className="h-5 w-5" />
    </span>
  );
}

export function TransactionAmount({
  transaction,
}: {
  transaction: Pick<Transaction, "amount" | "type">;
}) {
  return (
    <span
      className={cn(
        "font-semibold tabular-nums whitespace-nowrap",
        transaction.type === "income" ? "text-income" : "text-expense",
      )}
    >
      {formatSignedCurrency(signedAmount(transaction))}
    </span>
  );
}