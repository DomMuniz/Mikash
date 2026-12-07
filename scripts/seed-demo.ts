import "dotenv/config";
import assert from "node:assert/strict";
import {
  demoCategories,
  demoCategoryExpenses,
  demoMonthlyEvolution,
  demoSummary,
  demoTransactions,
} from "@/data/demo";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth-rules";
import { DEMO_ACCOUNT_EMAIL, DEMO_ACCOUNT_NAME } from "@/lib/demo-account";
import { addMonths } from "@/lib/months";
import { createAuth } from "@/server/auth/create-auth";
import { createPrismaClient } from "@/server/prisma-client";
import { getDashboardData } from "@/server/queries/dashboard";
import type { Cents } from "@/types/finance";

const SALARY: Cents = 620000;
const OPENING_CATEGORY = "Saldo inicial";

interface SeedTransaction {
  categoryName: string;
  type: "INCOME" | "EXPENSE";
  amount: Cents;
  description: string;
  /** "AAAA-MM-DD" */
  date: string;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} não definida. Veja o .env.example.`);
  return value;
}

const categoryNames = new Map(
  demoCategories.map((category) => [category.id, category.name]),
);

function nameOf(categoryId: string): string {
  const name = categoryNames.get(categoryId);
  if (!name) throw new Error(`Categoria desconhecida: ${categoryId}`);
  return name;
}

/** Gera movimentações individuais cujos totais reproduzem os dados da Sprint 01. */
function buildTransactions(): SeedTransaction[] {
  const rows: SeedTransaction[] = [];
  const first = demoMonthlyEvolution[0];
  const reference = demoMonthlyEvolution[demoMonthlyEvolution.length - 1];

  // Saldo que existia antes do primeiro mês da demonstração.
  rows.push({
    categoryName: OPENING_CATEGORY,
    type: "INCOME",
    amount: first.balance - first.income + first.expense,
    description: "Saldo inicial",
    date: `${addMonths(first.month, -1)}-28`,
  });

  // Receitas de todos os meses: salário fixo + freelance (a diferença).
  for (const item of demoMonthlyEvolution) {
    rows.push({
      categoryName: "Salário",
      type: "INCOME",
      amount: SALARY,
      description: "Salário",
      date: `${item.month}-05`,
    });

    const freelance = item.income - SALARY;
    if (freelance > 0) {
      rows.push({
        categoryName: "Freelance",
        type: "INCOME",
        amount: freelance,
        description: "Projeto freelance",
        date: `${item.month}-18`,
      });
    }
  }

  // Mês de referência: as despesas da lista de recentes + o que falta por categoria.
  const listedExpenses = demoTransactions.filter(
    (transaction) => transaction.type === "expense",
  );
  for (const transaction of listedExpenses) {
    rows.push({
      categoryName: nameOf(transaction.categoryId),
      type: "EXPENSE",
      amount: transaction.amount,
      description: transaction.description,
      date: transaction.date,
    });
  }
  for (const { categoryId, amount } of demoCategoryExpenses) {
    const listed = listedExpenses
      .filter((transaction) => transaction.categoryId === categoryId)
      .reduce((sum, transaction) => sum + transaction.amount, 0);
    const remaining = amount - listed;

    if (remaining > 0) {
      rows.push({
        categoryName: nameOf(categoryId),
        type: "EXPENSE",
        amount: remaining,
        description: "Demais despesas do mês",
        date: `${reference.month}-02`,
      });
    }
  }

  // Demais meses: uma despesa por categoria, proporcional à do mês de referência.
  for (const item of demoMonthlyEvolution.slice(0, -1)) {
    const amounts = demoCategoryExpenses.map(({ categoryId, amount }) => ({
      categoryId,
      amount: Math.round((amount * item.expense) / reference.expense),
    }));
    // O resíduo do arredondamento vai para a primeira categoria, para o total fechar.
    amounts[0].amount +=
      item.expense - amounts.reduce((sum, entry) => sum + entry.amount, 0);

    for (const { categoryId, amount } of amounts) {
      rows.push({
        categoryName: nameOf(categoryId),
        type: "EXPENSE",
        amount,
        description: `Despesas de ${nameOf(categoryId).toLowerCase()}`,
        date: `${item.month}-15`,
      });
    }
  }

  return rows;
}

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("O seed de demonstração não pode rodar em produção.");
  }

  const databaseUrl = requireEnv("DATABASE_URL");
  const password = requireEnv("SEED_DEMO_PASSWORD");
  if (password.length < PASSWORD_MIN_LENGTH) {
    throw new Error(
      `SEED_DEMO_PASSWORD deve ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`,
    );
  }

  const db = createPrismaClient(databaseUrl);

  try {
    console.log(`Banco: ${new URL(databaseUrl).pathname.slice(1)}`);

    const auth = createAuth({
      db,
      secret: requireEnv("BETTER_AUTH_SECRET"),
      baseURL: requireEnv("BETTER_AUTH_URL"),
    });

    // Recria a conta (a cascata remove categorias e movimentações antigas).
    await db.user.deleteMany({ where: { email: DEMO_ACCOUNT_EMAIL } });
    const { user } = await auth.api.signUpEmail({
      body: { name: DEMO_ACCOUNT_NAME, email: DEMO_ACCOUNT_EMAIL, password },
    });

    const categoryDefinitions = [
      ...demoCategories.map((category) => ({
        name: category.name,
        type: category.type === "income" ? ("INCOME" as const) : ("EXPENSE" as const),
      })),
      { name: OPENING_CATEGORY, type: "INCOME" as const },
    ];

    const categoryIds = new Map<string, string>();
    for (const definition of categoryDefinitions) {
      const created = await db.category.create({
        data: { userId: user.id, ...definition },
      });
      categoryIds.set(definition.name, created.id);
    }

    const idOf = (name: string): string => {
      const id = categoryIds.get(name);
      if (!id) throw new Error(`Categoria sem id: ${name}`);
      return id;
    };

    const rows = buildTransactions();
    await db.transaction.createMany({
      data: rows.map((row) => ({
        userId: user.id,
        categoryId: idOf(row.categoryName),
        type: row.type,
        amount: row.amount,
        description: row.description,
        date: new Date(`${row.date}T00:00:00Z`),
      })),
    });

    // Conferência: o dashboard lido do banco precisa ser idêntico ao da Sprint 01.
    const data = await getDashboardData(db, user.id);
    assert.ok(data, "O dashboard deveria ter dados.");

    assert.deepStrictEqual(data.evolution, demoMonthlyEvolution);
    assert.deepStrictEqual(data.summary, demoSummary);

    const nameById = new Map(data.categories.map((c) => [c.id, c.name]));
    const byName = (a: { name: string }, b: { name: string }) =>
      a.name.localeCompare(b.name);
    assert.deepStrictEqual(
      data.categoryExpenses
        .map((entry) => ({
          name: nameById.get(entry.categoryId),
          amount: entry.amount,
        }))
        .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? "")),
      demoCategoryExpenses
        .map((entry) => ({
          name: nameOf(entry.categoryId),
          amount: entry.amount,
        }))
        .sort(byName),
    );

    const toRecent = (
      items: { description: string; amount: number; type: string; date: string }[],
    ) =>
      items.map((item) => [item.description, item.amount, item.type, item.date]);
    assert.deepStrictEqual(
      toRecent(data.recentTransactions),
      toRecent(demoTransactions),
    );

    console.log(
      `Conta de demonstração pronta: ${DEMO_ACCOUNT_EMAIL} (senha: a de SEED_DEMO_PASSWORD)`,
    );
    console.log(`Movimentações criadas: ${rows.length}`);
    console.log("Conferência OK: os dados do banco são idênticos aos da Sprint 01.");
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error("Falha no seed:", error);
  process.exitCode = 1;
});