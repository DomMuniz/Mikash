import type { Metadata } from "next";
import { CategorySection } from "@/components/dashboard/CategorySection";
import { EvolutionSection } from "@/components/dashboard/EvolutionSection";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import {
  demoCategories,
  demoCategoryExpenses,
  demoMonthlyEvolution,
  demoSummary,
  demoTransactions,
} from "@/data/demo";
import { formatMonth } from "@/lib/format";
import { requireUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  // Defesa real: a sessão é validada no servidor (o proxy só vê se existe cookie).
  await requireUser();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">
          Visão geral de {formatMonth(demoSummary.period, "long")}, com dados demonstrativos.
        </p>
      </div>

      <SummaryCards summary={demoSummary} />

      <div className="grid gap-4 lg:grid-cols-3">
        <EvolutionSection data={demoMonthlyEvolution} className="lg:col-span-2" />
        <CategorySection
          expenses={demoCategoryExpenses}
          categories={demoCategories}
          period={demoSummary.period}
        />
      </div>

      <RecentTransactions
        transactions={demoTransactions}
        categories={demoCategories}
      />
    </div>
  );
}