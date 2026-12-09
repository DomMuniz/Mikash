import "server-only";
import type { TransactionRow } from "@/lib/transactions";
import { idSchema } from "@/schemas/common";
import type { TransactionFilters } from "@/schemas/transaction-filters";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { listCategories } from "@/server/queries/categories";
import { fromDbType, toIsoDate } from "@/server/queries/mappers";
import {
  findTransaction,
  listTransactions,
} from "@/server/queries/transactions";
import type { CategoryOption } from "@/types/category";
import type { Transaction } from "@/types/finance";

/** Movimentações do usuário LOGADO, filtradas e paginadas. */
export async function loadTransactions(
  filters: TransactionFilters,
  page: number,
) {
  const user = await requireUser();
  const result = await listTransactions(db, user.id, filters, page);

  const rows: TransactionRow[] = result.rows.map((row) => ({
    id: row.id,
    description: row.description,
    amount: row.amount,
    type: fromDbType(row.type),
    categoryId: row.categoryId,
    date: toIsoDate(row.date),
    categoryName: row.category.name,
  }));

  return {
    rows,
    total: result.total,
    page: result.page,
    pageCount: result.pageCount,
  };
}

/** Uma movimentação do usuário logado, ou null (inexistente, de outra pessoa ou id inválido). */
export async function loadTransaction(id: string): Promise<Transaction | null> {
  const user = await requireUser();
  if (!idSchema.safeParse(id).success) return null;

  const row = await findTransaction(db, user.id, id);
  if (!row) return null;

  return {
    id: row.id,
    description: row.description,
    amount: row.amount,
    type: fromDbType(row.type),
    categoryId: row.categoryId,
    date: toIsoDate(row.date),
  };
}

/** Categorias do usuário logado, para os seletores dos formulários e filtros. */
export async function loadCategoryOptions(): Promise<CategoryOption[]> {
  const user = await requireUser();
  const rows = await listCategories(db, user.id);

  return rows.map((row) => ({ id: row.id, name: row.name, type: row.type }));
}