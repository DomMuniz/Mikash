import "server-only";
import { revalidatePath } from "next/cache";

/** Invalida o cache do navegador das telas que mostram categorias e movimentações. */
export function revalidateFinanceViews() {
  revalidatePath("/dashboard");
  revalidatePath("/categorias");
  revalidatePath("/movimentacoes");
}