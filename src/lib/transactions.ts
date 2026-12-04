import type { Category, Cents, Transaction } from "@/types/finance";

export interface TransactionRow extends Transaction {
  categoryName: string;
}

/** Valor com sinal: positivo para receitas, negativo para despesas. */
export function signedAmount(
  transaction: Pick<Transaction, "amount" | "type">,
): Cents {
  return transaction.type === "income"
    ? transaction.amount
    : -transaction.amount;
}

/** Movimentações mais recentes primeiro, já com o nome da categoria. */
export function getRecentTransactions(
  transactions: Transaction[],
  categories: Category[],
  limit = 8,
): TransactionRow[] {
  const names = new Map(categories.map((category) => [category.id, category.name]));

  return [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit)
    .map((transaction) => ({
      ...transaction,
      categoryName: names.get(transaction.categoryId) ?? "Sem categoria",
    }));
}