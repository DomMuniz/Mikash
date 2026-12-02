import { demoMonthlyEvolution, demoSummary, demoTransactions, DEMO_DATA_NOTICE } from "@/data/demo";
import { cn } from "@/lib/cn";
import {
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  formatMonth,
  formatPercent,
  formatSignedCurrency,
} from "@/lib/format";

interface SwatchItem {
  name: string;
  className: string;
}

// As classes precisam aparecer por extenso: o Tailwind não detecta nomes montados dinamicamente.
const primary: SwatchItem[] = [
  { name: "50", className: "bg-primary-50" },
  { name: "100", className: "bg-primary-100" },
  { name: "200", className: "bg-primary-200" },
  { name: "300", className: "bg-primary-300" },
  { name: "400", className: "bg-primary-400" },
  { name: "500", className: "bg-primary-500" },
  { name: "600 (marca)", className: "bg-primary-600" },
  { name: "700", className: "bg-primary-700" },
  { name: "800", className: "bg-primary-800" },
  { name: "900", className: "bg-primary-900" },
  { name: "950", className: "bg-primary-950" },
];

const semantic: SwatchItem[] = [
  { name: "income", className: "bg-income" },
  { name: "income-soft", className: "bg-income-soft" },
  { name: "expense", className: "bg-expense" },
  { name: "expense-soft", className: "bg-expense-soft" },
  { name: "warning", className: "bg-warning" },
  { name: "warning-soft", className: "bg-warning-soft" },
];

const neutral: SwatchItem[] = [
  { name: "background", className: "bg-background" },
  { name: "surface", className: "bg-surface" },
  { name: "foreground", className: "bg-foreground" },
  { name: "muted", className: "bg-muted" },
  { name: "line", className: "bg-line" },
  { name: "line-strong", className: "bg-line-strong" },
];

const charts: SwatchItem[] = [
  { name: "chart-1", className: "bg-chart-1" },
  { name: "chart-2", className: "bg-chart-2" },
  { name: "chart-3", className: "bg-chart-3" },
  { name: "chart-4", className: "bg-chart-4" },
  { name: "chart-5", className: "bg-chart-5" },
  { name: "chart-6", className: "bg-chart-6" },
];

function SwatchGroup({ title, items }: { title: string; items: SwatchItem[] }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {items.map((item) => (
          <li key={item.name}>
            <div
              aria-hidden="true"
              className={cn("h-12 rounded-lg border border-line", item.className)}
            />
            <p className="mt-1 text-xs text-muted">{item.name}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-10 px-4 py-10 sm:px-6">
      <header className="space-y-3">
        <p className="text-sm font-semibold text-primary-700">
          Sprint 01 · Entrega 1.1
        </p>
        <h1 className="text-3xl font-bold tracking-tight">
          Mikash: fundação visual
        </h1>
        <p className="rounded-lg bg-warning-soft px-4 py-3 text-sm font-medium text-warning">
          {DEMO_DATA_NOTICE}
        </p>
      </header>

      <SwatchGroup title="Marca (teal)" items={primary} />
      <SwatchGroup title="Semânticas" items={semantic} />
      <SwatchGroup title="Neutros" items={neutral} />
      <SwatchGroup title="Gráficos" items={charts} />

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Tipografia (Plus Jakarta Sans)</h2>
        <div className="space-y-2 rounded-card bg-surface p-5 shadow-card">
          <p className="text-3xl font-bold">Saldo total</p>
          <p className="text-xl font-semibold">Receitas e despesas</p>
          <p className="text-base">Texto de corpo para descrições e parágrafos.</p>
          <p className="text-sm text-muted">Texto secundário e legendas.</p>
          <p className="text-3xl font-bold tabular-nums">
            {formatCurrency(demoSummary.balance)}
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">
          Resumo de {formatMonth(demoSummary.period, "long")}
        </h2>
        <dl className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-card bg-surface p-5 shadow-card">
            <dt className="text-sm text-muted">Saldo</dt>
            <dd className="text-xl font-bold tabular-nums">
              {formatCurrency(demoSummary.balance)}
            </dd>
          </div>
          <div className="rounded-card bg-surface p-5 shadow-card">
            <dt className="text-sm text-muted">Receitas</dt>
            <dd className="text-xl font-bold tabular-nums text-income">
              {formatSignedCurrency(demoSummary.income)}
            </dd>
            <dd className="text-xs text-muted">
              {formatPercent(demoSummary.income / demoSummary.previousIncome - 1)} vs. mês anterior
            </dd>
          </div>
          <div className="rounded-card bg-surface p-5 shadow-card">
            <dt className="text-sm text-muted">Despesas</dt>
            <dd className="text-xl font-bold tabular-nums text-expense">
              {formatSignedCurrency(-demoSummary.expense)}
            </dd>
            <dd className="text-xs text-muted">
              {formatPercent(demoSummary.expense / demoSummary.previousExpense - 1)} vs. mês anterior
            </dd>
          </div>
        </dl>
        <p className="text-sm text-muted">
          Evolução do saldo:{" "}
          {demoMonthlyEvolution
            .map((m) => `${formatMonth(m.month)} ${formatCompactCurrency(m.balance)}`)
            .join(" · ")}
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Movimentações (demonstrativas)</h2>
        <ul className="divide-y divide-line rounded-card bg-surface shadow-card">
          {demoTransactions.map((tx) => (
            <li key={tx.id} className="flex items-center justify-between gap-4 px-5 py-3">
              <div>
                <p className="font-medium">{tx.description}</p>
                <p className="text-sm text-muted">{formatDate(tx.date)}</p>
              </div>
              <p
                className={cn(
                  "font-semibold tabular-nums",
                  tx.type === "income" ? "text-income" : "text-expense",
                )}
              >
                {formatSignedCurrency(tx.type === "income" ? tx.amount : -tx.amount)}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}