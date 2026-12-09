import "server-only";
import type { PrismaClient } from "@/generated/prisma/client";
import { addMonths } from "@/lib/months";
import type { TransactionFilters } from "@/schemas/transaction-filters";
import { errorCode } from "./errors";

/*
 * REGRAS DESTA CAMADA (isolamento por usuário):
 *  1. `userId` SEMPRE vem da sessão (requireUser), nunca de entrada do cliente.
 *  2. Toda consulta filtra por `userId` na própria cláusula `where`.
 *  3. Busca por id usa { id, userId }: registro alheio vira "não encontrado".
 */

export const TRANSACTIONS_PAGE_SIZE = 20;

/** Movimentações mais recentes do usuário, com o nome da categoria. */
export function listRecentTransactions(
  db: PrismaClient,
  userId: string,
  limit = 8,
) {
  return db.transaction.findMany({
    where: { userId },
    include: { category: { select: { name: true } } },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
}

function startOfMonth(month: string): Date {
  return new Date(`${month}-01T00:00:00Z`);
}

function buildWhere(userId: string, filters: TransactionFilters) {
  return {
    userId,
    ...(filters.type ? { type: filters.type } : {}),
    ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
    ...(filters.month
      ? {
          date: {
            gte: startOfMonth(filters.month),
            lt: startOfMonth(addMonths(filters.month, 1)),
          },
        }
      : {}),
  };
}

/** Movimentações do usuário com filtros e páginas (a página é ajustada ao total). */
export async function listTransactions(
  db: PrismaClient,
  userId: string,
  filters: TransactionFilters,
  page: number,
  pageSize = TRANSACTIONS_PAGE_SIZE,
) {
  const where = buildWhere(userId, filters);

  const total = await db.transaction.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(Math.max(page, 1), pageCount);

  const rows = await db.transaction.findMany({
    where,
    include: { category: { select: { name: true } } },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }, { id: "desc" }],
    skip: (currentPage - 1) * pageSize,
    take: pageSize,
  });

  return { rows, total, page: currentPage, pageCount };
}

/** Uma movimentação do usuário, ou null se não existir ou for de outra pessoa. */
export function findTransaction(db: PrismaClient, userId: string, id: string) {
  return db.transaction.findFirst({ where: { id, userId } });
}

export interface TransactionInput {
  categoryId: string;
  /** Centavos, sempre positivo. */
  amount: number;
  description: string;
  /** "AAAA-MM-DD" */
  date: string;
}

/** A categoria precisa existir e ser do usuário; o tipo da movimentação vem dela. */
function findOwnCategory(db: PrismaClient, userId: string, categoryId: string) {
  return db.category.findFirst({
    where: { id: categoryId, userId },
    select: { id: true, type: true },
  });
}

export async function createTransaction(
  db: PrismaClient,
  userId: string,
  input: TransactionInput,
): Promise<{ ok: true; id: string } | { ok: false; reason: "invalid_category" }> {
  const category = await findOwnCategory(db, userId, input.categoryId);
  if (!category) return { ok: false, reason: "invalid_category" };

  try {
    const created = await db.transaction.create({
      data: {
        userId,
        categoryId: category.id,
        type: category.type,
        amount: input.amount,
        description: input.description,
        date: new Date(`${input.date}T00:00:00Z`),
      },
    });
    return { ok: true, id: created.id };
  } catch (error) {
    // Chave composta: a categoria deixou de ser válida entre a checagem e a gravação.
    if (errorCode(error) === "P2003") {
      return { ok: false, reason: "invalid_category" };
    }
    throw error;
  }
}

export async function updateTransaction(
  db: PrismaClient,
  userId: string,
  id: string,
  input: TransactionInput,
): Promise<"ok" | "not_found" | "invalid_category"> {
  const category = await findOwnCategory(db, userId, input.categoryId);
  if (!category) return "invalid_category";

  try {
    const { count } = await db.transaction.updateMany({
      where: { id, userId },
      data: {
        categoryId: category.id,
        type: category.type,
        amount: input.amount,
        description: input.description,
        date: new Date(`${input.date}T00:00:00Z`),
      },
    });
    return count > 0 ? "ok" : "not_found";
  } catch (error) {
    if (errorCode(error) === "P2003") return "invalid_category";
    throw error;
  }
}

/** Apaga uma movimentação do usuário. Retorna false se não existir ou for de outra pessoa. */
export async function deleteTransaction(
  db: PrismaClient,
  userId: string,
  id: string,
): Promise<boolean> {
  const { count } = await db.transaction.deleteMany({ where: { id, userId } });
  return count > 0;
}