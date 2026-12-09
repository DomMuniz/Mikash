"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getField } from "@/lib/form-data";
import type { FormState } from "@/lib/form-state";
import { idSchema } from "@/schemas/common";
import { transactionFormSchema } from "@/schemas/transaction";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import {
  createTransaction,
  deleteTransaction,
  updateTransaction,
} from "@/server/queries/transactions";
import { revalidateFinanceViews } from "@/server/revalidate";

type TransactionFormState = FormState<
  "description" | "amount" | "date" | "categoryId"
>;

const NOT_FOUND_MESSAGE = "Movimentação não encontrada.";
const INVALID_CATEGORY_MESSAGE = "Escolha uma categoria válida.";

function readValues(formData: FormData) {
  return {
    description: getField(formData, "description"),
    amount: getField(formData, "amount"),
    date: getField(formData, "date"),
    categoryId: getField(formData, "categoryId"),
  };
}

export async function createTransactionAction(
  _previousState: TransactionFormState,
  formData: FormData,
): Promise<TransactionFormState> {
  const user = await requireUser();
  const values = readValues(formData);

  const parsed = transactionFormSchema.safeParse(values);
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const result = await createTransaction(db, user.id, parsed.data);
  if (!result.ok) {
    return { errors: { categoryId: [INVALID_CATEGORY_MESSAGE] }, values };
  }

  revalidateFinanceViews();
  redirect("/movimentacoes");
}

/** O primeiro parâmetro (id) é fixado com .bind na página; o restante vem do formulário. */
export async function updateTransactionAction(
  id: string,
  _previousState: TransactionFormState,
  formData: FormData,
): Promise<TransactionFormState> {
  const user = await requireUser();
  const values = readValues(formData);

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) {
    return { errors: { form: [NOT_FOUND_MESSAGE] }, values };
  }

  const parsed = transactionFormSchema.safeParse(values);
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const result = await updateTransaction(db, user.id, parsedId.data, parsed.data);
  if (result === "invalid_category") {
    return { errors: { categoryId: [INVALID_CATEGORY_MESSAGE] }, values };
  }
  if (result === "not_found") {
    return { errors: { form: [NOT_FOUND_MESSAGE] }, values };
  }

  revalidateFinanceViews();
  redirect("/movimentacoes");
}

export async function deleteTransactionAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();

  const parsedId = idSchema.safeParse(getField(formData, "id"));
  if (!parsedId.success) {
    return { errors: { form: [NOT_FOUND_MESSAGE] } };
  }

  const deleted = await deleteTransaction(db, user.id, parsedId.data);
  if (!deleted) {
    return { errors: { form: [NOT_FOUND_MESSAGE] } };
  }

  revalidateFinanceViews();
  redirect("/movimentacoes");
}