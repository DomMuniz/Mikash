"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getField } from "@/lib/form-data";
import type { FormState } from "@/lib/form-state";
import { createCategorySchema, renameCategorySchema } from "@/schemas/category";
import { idSchema } from "@/schemas/common";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import {
  createCategory,
  deleteCategory,
  renameCategory,
} from "@/server/queries/categories";
import { revalidateFinanceViews } from "@/server/revalidate";

type CategoryFormState = FormState<"name" | "type">;

const DUPLICATE_MESSAGE = "Já existe uma categoria com este nome.";
const NOT_FOUND_MESSAGE = "Categoria não encontrada.";

export async function createCategoryAction(
  _previousState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const user = await requireUser();
  const values = {
    name: getField(formData, "name"),
    type: getField(formData, "type"),
  };

  const parsed = createCategorySchema.safeParse(values);
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const result = await createCategory(db, user.id, parsed.data);
  if (!result.ok) {
    return { errors: { name: [DUPLICATE_MESSAGE] }, values };
  }

  revalidateFinanceViews();
  redirect("/categorias");
}

/** O primeiro parâmetro (id) é fixado com .bind na página; o restante vem do formulário. */
export async function renameCategoryAction(
  id: string,
  _previousState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const user = await requireUser();
  const values = { name: getField(formData, "name") };

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) {
    return { errors: { form: [NOT_FOUND_MESSAGE] }, values };
  }

  const parsed = renameCategorySchema.safeParse(values);
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const result = await renameCategory(
    db,
    user.id,
    parsedId.data,
    parsed.data.name,
  );
  if (result === "duplicate") {
    return { errors: { name: [DUPLICATE_MESSAGE] }, values };
  }
  if (result === "not_found") {
    return { errors: { form: [NOT_FOUND_MESSAGE] }, values };
  }

  revalidateFinanceViews();
  redirect("/categorias");
}

export async function deleteCategoryAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();

  const parsedId = idSchema.safeParse(getField(formData, "id"));
  if (!parsedId.success) {
    return { errors: { form: [NOT_FOUND_MESSAGE] } };
  }

  const result = await deleteCategory(db, user.id, parsedId.data);
  if (result === "in_use") {
    return {
      errors: {
        form: ["Esta categoria possui movimentações e não pode ser excluída."],
      },
    };
  }
  if (result === "not_found") {
    return { errors: { form: [NOT_FOUND_MESSAGE] } };
  }

  revalidateFinanceViews();
  redirect("/categorias");
}