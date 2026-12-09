import { z } from "zod";
import { idSchema } from "./common";

export interface TransactionFilters {
  /** "AAAA-MM" */
  month?: string;
  type?: "INCOME" | "EXPENSE";
  categoryId?: string;
}

const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
const typeSchema = z.enum(["INCOME", "EXPENSE"]);
const pageSchema = z.coerce.number().int().min(1).max(100000);

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Lê filtros e página da URL; valores inválidos são ignorados (nunca geram erro). */
export function parseTransactionFilters(params: SearchParams): {
  filters: TransactionFilters;
  page: number;
} {
  const month = monthSchema.safeParse(first(params.mes));
  const type = typeSchema.safeParse(first(params.tipo));
  const category = idSchema.safeParse(first(params.categoria));
  const page = pageSchema.safeParse(first(params.pagina));

  return {
    filters: {
      ...(month.success ? { month: month.data } : {}),
      ...(type.success ? { type: type.data } : {}),
      ...(category.success ? { categoryId: category.data } : {}),
    },
    page: page.success ? page.data : 1,
  };
}