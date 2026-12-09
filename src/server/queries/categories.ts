import "server-only";
import type { PrismaClient } from "@/generated/prisma/client";
import { DEFAULT_CATEGORIES } from "@/lib/default-categories";

type CategoryType = "INCOME" | "EXPENSE";

function errorCode(error: unknown): string | undefined {
  if (typeof error === "object" && error !== null && "code" in error) {
    return String((error as { code: unknown }).code);
  }
  return undefined;
}

/** Categorias do usuário (mesmas regras de isolamento de transactions.ts). */
export function listCategories(db: PrismaClient, userId: string) {
  return db.category.findMany({
    where: { userId },
    orderBy: [{ type: "asc" }, { name: "asc" }],
  });
}

/** Categorias do usuário com a quantidade de movimentações de cada uma. */
export async function listCategoriesWithUsage(db: PrismaClient, userId: string) {
  const rows = await db.category.findMany({
    where: { userId },
    include: { _count: { select: { transactions: true } } },
    orderBy: { name: "asc" },
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    type: row.type,
    transactionCount: row._count.transactions,
  }));
}

/** Uma categoria do usuário, ou null se não existir ou for de outra pessoa. */
export function findCategory(db: PrismaClient, userId: string, id: string) {
  return db.category.findFirst({ where: { id, userId } });
}

/** Cria uma categoria. Nome repetido no mesmo tipo retorna { ok: false }. */
export async function createCategory(
  db: PrismaClient,
  userId: string,
  input: { name: string; type: CategoryType },
): Promise<{ ok: true; id: string } | { ok: false; reason: "duplicate" }> {
  try {
    const created = await db.category.create({
      data: { userId, name: input.name, type: input.type },
    });
    return { ok: true, id: created.id };
  } catch (error) {
    if (errorCode(error) === "P2002") return { ok: false, reason: "duplicate" };
    throw error;
  }
}

/** Renomeia uma categoria do usuário (o tipo nunca muda). */
export async function renameCategory(
  db: PrismaClient,
  userId: string,
  id: string,
  name: string,
): Promise<"ok" | "not_found" | "duplicate"> {
  try {
    const { count } = await db.category.updateMany({
      where: { id, userId },
      data: { name },
    });
    return count > 0 ? "ok" : "not_found";
  } catch (error) {
    if (errorCode(error) === "P2002") return "duplicate";
    throw error;
  }
}

/** Exclui uma categoria do usuário, desde que não tenha movimentações. */
export async function deleteCategory(
  db: PrismaClient,
  userId: string,
  id: string,
): Promise<"ok" | "not_found" | "in_use"> {
  const category = await db.category.findFirst({
    where: { id, userId },
    select: { id: true },
  });
  if (!category) return "not_found";

  const used = await db.transaction.count({
    where: { categoryId: id, userId },
  });
  if (used > 0) return "in_use";

  try {
    const { count } = await db.category.deleteMany({ where: { id, userId } });
    return count > 0 ? "ok" : "not_found";
  } catch (error) {
    // Uma movimentação pode ter sido criada entre a checagem e a exclusão.
    if (errorCode(error) === "P2003") return "in_use";
    throw error;
  }
}

/** Cria as categorias padrão do usuário; pode ser chamada mais de uma vez sem duplicar. */
export async function ensureDefaultCategories(
  db: PrismaClient,
  userId: string,
): Promise<void> {
  await db.category.createMany({
    data: DEFAULT_CATEGORIES.map((category) => ({
      userId,
      name: category.name,
      type: category.type,
    })),
    skipDuplicates: true,
  });
}