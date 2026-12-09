"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { AuthFormState } from "@/lib/auth-form";
import { signInSchema, signUpSchema } from "@/schemas/auth";
import { auth } from "@/server/auth/auth";
import { db } from "@/server/db";
import { ensureDefaultCategories } from "@/server/queries/categories";

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function isTooManyRequests(error: APIError): boolean {
  return error.statusCode === 429;
}

const TOO_MANY_REQUESTS_MESSAGE =
  "Muitas tentativas. Aguarde um instante e tente novamente.";

export async function signInAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = field(formData, "email");
  const parsed = signInSchema.safeParse({
    email,
    password: field(formData, "password"),
  });

  if (!parsed.success) {
    return {
      errors: z.flattenError(parsed.error).fieldErrors,
      values: { email },
    };
  }

  try {
    await auth.api.signInEmail({
      body: parsed.data,
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) {
      return {
        errors: {
          form: [
            isTooManyRequests(error)
              ? TOO_MANY_REQUESTS_MESSAGE
              : "E-mail ou senha incorretos.",
          ],
        },
        values: { email },
      };
    }
    throw error;
  }

  // Fora do try/catch: o redirect do Next funciona lançando uma exceção interna.
  redirect("/dashboard");
}

export async function signUpAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const name = field(formData, "name");
  const email = field(formData, "email");
  const parsed = signUpSchema.safeParse({
    name,
    email,
    password: field(formData, "password"),
    confirmPassword: field(formData, "confirmPassword"),
  });

  if (!parsed.success) {
    return {
      errors: z.flattenError(parsed.error).fieldErrors,
      values: { name, email },
    };
  }

  let userId: string;
  try {
    const result = await auth.api.signUpEmail({
      body: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      },
      headers: await headers(),
    });
    userId = result.user.id;
  } catch (error) {
    if (error instanceof APIError) {
      const code = String(error.body?.code ?? "");
      const message = isTooManyRequests(error)
        ? TOO_MANY_REQUESTS_MESSAGE
        : code.includes("ALREADY_EXISTS")
          ? "Já existe uma conta com este e-mail. Tente entrar."
          : "Não foi possível criar a conta. Confira os dados e tente novamente.";

      return { errors: { form: [message] }, values: { name, email } };
    }
    throw error;
  }

  // Categorias padrão (idempotente). Se falhar, a conta continua válida
  // e a pessoa pode criar as categorias manualmente.
  try {
    await ensureDefaultCategories(db, userId);
  } catch {
    console.error("Não foi possível criar as categorias padrão da conta nova.");
  }

  redirect("/dashboard");
}

export async function signOutAction() {
  try {
    await auth.api.signOut({ headers: await headers() });
  } catch (error) {
    // Sem sessão ativa não há o que encerrar: seguimos para a tela de entrada.
    if (!(error instanceof APIError)) throw error;
  }

  redirect("/entrar");
}