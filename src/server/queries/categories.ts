import "server-only";
import type { PrismaClient } from "@/generated/prisma/client";

/** Categorias do usuário (mesmas regras de isolamento de transactions.ts). */
export function listCategories(db: PrismaClient, userId: string) {
  return db.category.findMany({
    where: { userId },
    orderBy: [{ type: "asc" }, { name: "asc" }],
  });
}

/** Uma categoria do usuário, ou null se não existir ou for de outra pessoa. */
export function findCategory(db: PrismaClient, userId: string, id: string) {
  return db.category.findFirst({ where: { id, userId } });
}