import type { Metadata } from "next";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Dashboard" };

function Placeholder({ label, className }: { label: string; className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-card border border-dashed border-line-strong bg-surface p-4 text-center text-sm text-muted",
        className,
      )}
    >
      {label}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">
          Visão geral das suas finanças. O conteúdo será construído nas próximas entregas.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Placeholder label="Saldo (entrega 1.4)" className="h-28" />
        <Placeholder label="Receitas (entrega 1.4)" className="h-28" />
        <Placeholder label="Despesas (entrega 1.4)" className="h-28" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Placeholder
          label="Gráfico de evolução (entrega 1.5)"
          className="h-72 lg:col-span-2"
        />
        <Placeholder label="Despesas por categoria (entrega 1.6)" className="h-72" />
      </div>

      <Placeholder label="Movimentações recentes (entrega 1.7)" className="h-64" />
    </div>
  );
}