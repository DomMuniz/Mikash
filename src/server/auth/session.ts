import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";

/**
 * Sessão atual, validada no servidor e no banco (ou null).
 * `cache` reaproveita o resultado dentro da mesma requisição.
 */
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

/** Exige usuário autenticado; sem sessão válida, envia para /entrar. */
export async function requireUser() {
  const session = await getSession();

  if (!session) {
    redirect("/entrar");
  }

  return session.user;
}