import type { TransactionType } from "@/types/finance";

/** Banco (INCOME/EXPENSE) -> interface ("income"/"expense"). */
export function fromDbType(type: "INCOME" | "EXPENSE"): TransactionType {
  return type === "INCOME" ? "income" : "expense";
}

/** Data do banco (sem hora, em UTC) -> "AAAA-MM-DD". */
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}