import "server-only";
import { idSchema } from "@/schemas/common";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import {
  findCategory,
  listCategoriesWithUsage,
} from "@/server/queries/categories";

/** Categorias do usuário LOGADO, com a quantidade de movimentações de cada uma. */
export async function loadCategories() {
  const user = await requireUser();
  return listCategoriesWithUsage(db, user.id);
}

/** Uma categoria do usuário logado, ou null (inexistente, de outra pessoa ou id inválido). */
export async function loadCategory(id: string) {
  const user = await requireUser();
  if (!idSchema.safeParse(id).success) return null;
  return findCategory(db, user.id, id);
}