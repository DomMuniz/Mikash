import { z } from "zod";

export const CATEGORY_NAME_MAX_LENGTH = 40;

const nameSchema = z
  .string()
  .trim()
  .min(1, "Informe o nome da categoria.")
  .max(
    CATEGORY_NAME_MAX_LENGTH,
    `O nome deve ter no máximo ${CATEGORY_NAME_MAX_LENGTH} caracteres.`,
  );

export const categoryTypeSchema = z.enum(["INCOME", "EXPENSE"], {
  error: "Escolha o tipo da categoria.",
});

export const createCategorySchema = z.object({
  name: nameSchema,
  type: categoryTypeSchema,
});

export const renameCategorySchema = z.object({ name: nameSchema });