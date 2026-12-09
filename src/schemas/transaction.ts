import { z } from "zod";
import { parseMoneyToCents } from "@/lib/money";

export const DESCRIPTION_MAX_LENGTH = 80;

/** "AAAA-MM-DD", data real, entre os anos 2000 e 2100. */
function isValidDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 2000 || year > 2100) return false;

  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

const amountSchema = z
  .string()
  .refine((value) => parseMoneyToCents(value) !== null, {
    error: "Informe um valor válido, como 1.234,56.",
  })
  .transform((value) => parseMoneyToCents(value) as number);

export const transactionFormSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "Informe a descrição.")
    .max(
      DESCRIPTION_MAX_LENGTH,
      `A descrição deve ter no máximo ${DESCRIPTION_MAX_LENGTH} caracteres.`,
    ),
  amount: amountSchema,
  date: z.string().refine(isValidDate, { error: "Informe uma data válida." }),
  categoryId: z.uuid("Escolha uma categoria."),
});