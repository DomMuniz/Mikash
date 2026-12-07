import "server-only";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import {
  getDashboardData,
  type DashboardData,
} from "@/server/queries/dashboard";

/** Dados do dashboard do usuário LOGADO: o userId vem da sessão, nunca de parâmetro. */
export async function loadDashboard(): Promise<DashboardData | null> {
  const user = await requireUser();
  return getDashboardData(db, user.id);
}