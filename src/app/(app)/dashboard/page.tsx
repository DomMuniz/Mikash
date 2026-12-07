import type { Metadata } from "next";
import { CategorySection } from "@/components/dashboard/CategorySection";
import { EmptyDashboard } from "@/components/dashboard/EmptyDashboard";
import { EvolutionSection } from "@/components/dashboard/EvolutionSection";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { DemoNotice } from "@/components/layout/DemoNotice";
import { DEMO_ACCOUNT_EMAIL } from "@/lib/demo-account";
import { formatMonth } from "@/lib/format";
import { requireUser } from "@/server/auth/session";
import { loadDashboard } from "@/server/dashboard";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  // Defesa real: a sessão é validada no servidor (o proxy só vê se existe cookie).
  const user = await requireUser();
  const data = await loadDashboard();
  const isDemoAccount = user.email === DEMO_ACCOUNT_EMAIL;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">
          {data
            ? `Visão geral de ${formatMonth(data.summary.period, "long")}.`
            : "Visão geral das suas finanças."}
        </p>
      </div>

      {isDemoAccount ? <DemoNotice /> : null}

      {data ? (
        <>
          <SummaryCards summary={data.summary} />

          <div className="grid gap-4 lg:grid-cols-3">
            <EvolutionSection data={data.evolution} className="lg:col-span-2" />
            <CategorySection
              expenses={data.categoryExpenses}
              categories={data.categories}
              period={data.summary.period}
            />
          </div>

          <RecentTransactions
            transactions={data.recentTransactions}
            categories={data.categories}
          />
        </>
      ) : (
        <EmptyDashboard />
      )}
    </div>
  );
}