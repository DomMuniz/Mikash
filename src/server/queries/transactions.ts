import "server-only";
import type { PrismaClient } from "@/generated/prisma/client";

/*
 * REGRAS DESTA CAMADA (isolamento por usuário):
 *  1. `userId` SEMPRE vem da sessão (requireUser), nunca de entrada do cliente.
 *  2. Toda consulta filtra por `userId` na própria cláusula `where`.
 *  3. Busca por id usa { id, userId }: registro alheio vira "não encontrado".
 */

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

/** Uma movimentação do usuário, ou null se não existir ou for de outra pessoa. */
export function findTransaction(db: PrismaClient, userId: string, id: string) {
  return db.transaction.findFirst({ where: { id, userId} });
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