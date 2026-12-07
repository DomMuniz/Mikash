import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getDashboardData } from "@/server/queries/dashboard";
import { createTestDb } from "./helpers/db";

const db = createTestDb();
const EMAIL_PREFIX = "dashboard-test-";

function createUser(label: string) {
  return db.user.create({
    data: {
      id: randomUUID(),
      name: `Usuário ${label}`,
      email: `${EMAIL_PREFIX}${label}-${randomUUID()}@example.com`,
    },
  });
}

async function seedTransactions(
  userId: string,
  rows: {
    date: string;
    type: "INCOME" | "EXPENSE";
    amount: number;
    category: "Moradia" | "Lazer" | "Salário";
  }[],
) {
  const categories = {
    Moradia: await db.category.create({
      data: { userId, name: "Moradia", type: "EXPENSE" },
    }),
    Lazer: await db.category.create({
      data: { userId, name: "Lazer", type: "EXPENSE" },
    }),
    Salário: await db.category.create({
      data: { userId, name: "Salário", type: "INCOME" },
    }),
  };

  for (const row of rows) {
    await db.transaction.create({
      data: {
        userId,
        categoryId: categories[row.category].id,
        type: row.type,
        amount: row.amount,
        description: `${row.category} ${row.date}`,
        date: new Date(`${row.date}T00:00:00Z`),
      },
    });
  }

  return categories;
}

async function dashboardOf(userId: string) {
  const data = await getDashboardData(db, userId);
  if (!data) throw new Error("O usuário deveria ter dados.");
  return data;
}

let userX: string;
let userY: string;
let userEmpty: string;
let categoriesX: Awaited<ReturnType<typeof seedTransactions>>;
let categoriesY: Awaited<ReturnType<typeof seedTransactions>>;

// O onDelete: Cascade remove categorias e lançamentos dos usuários de teste.
async function cleanup() {
  await db.user.deleteMany({ where: { email: { startsWith: EMAIL_PREFIX } } });
}

beforeAll(async () => {
  await cleanup();
  userX = (await createUser("x")).id;
  userY = (await createUser("y")).id;
  userEmpty = (await createUser("vazio")).id;

  categoriesX = await seedTransactions(userX, [
    // Antes da janela de 6 meses (jun a nov): vira o saldo inicial.
    { date: "2026-02-01", type: "INCOME", amount: 500000, category: "Salário" },
    { date: "2026-09-10", type: "INCOME", amount: 100000, category: "Salário" },
    { date: "2026-10-05", type: "INCOME", amount: 200000, category: "Salário" },
    { date: "2026-10-12", type: "EXPENSE", amount: 50000, category: "Moradia" },
    { date: "2026-11-03", type: "EXPENSE", amount: 30000, category: "Moradia" },
    { date: "2026-11-04", type: "EXPENSE", amount: 20000, category: "Lazer" },
    { date: "2026-11-20", type: "INCOME", amount: 100000, category: "Salário" },
  ]);

  // Valores grandes e diferentes: qualquer vazamento para o usuário X apareceria.
  categoriesY = await seedTransactions(userY, [
    { date: "2026-11-15", type: "INCOME", amount: 999999, category: "Salário" },
    { date: "2026-11-16", type: "EXPENSE", amount: 888888, category: "Moradia" },
  ]);
});

afterAll(async () => {
  await cleanup();
  await db.$disconnect();
});

describe("getDashboardData", () => {
  it("usuário sem movimentações recebe null", async () => {
    expect(await getDashboardData(db, userEmpty)).toBeNull();
  });

  it("usa o mês da movimentação mais recente como referência (6 meses, mesmo sem dados)", async () => {
    const { evolution, summary } = await dashboardOf(userX);

    expect(evolution.map((item) => item.month)).toEqual([
      "2026-06",
      "2026-07",
      "2026-08",
      "2026-09",
      "2026-10",
      "2026-11",
    ]);
    expect(summary.period).toBe("2026-11");
  });

  it("soma receitas e despesas por mês", async () => {
    const { evolution } = await dashboardOf(userX);

    expect(evolution.map((item) => item.income)).toEqual([
      0, 0, 0, 100000, 200000, 100000,
    ]);
    expect(evolution.map((item) => item.expense)).toEqual([
      0, 0, 0, 0, 50000, 50000,
    ]);
  });

  it("o saldo acumula desde o que veio antes da janela", async () => {
    const { evolution, summary } = await dashboardOf(userX);

    expect(evolution.map((item) => item.balance)).toEqual([
      500000, 500000, 500000, 600000, 750000, 800000,
    ]);
    expect(summary).toEqual({
      period: "2026-11",
      balance: 800000,
      income: 100000,
      expense: 50000,
      previousIncome: 200000,
      previousExpense: 50000,
    });
  });

  it("agrupa as despesas do mês de referência por categoria", async () => {
    const { categoryExpenses } = await dashboardOf(userX);

    expect(
      new Map(categoryExpenses.map((item) => [item.categoryId, item.amount])),
    ).toEqual(
      new Map([
        [categoriesX.Moradia.id, 30000],
        [categoriesX.Lazer.id, 20000],
      ]),
    );
  });

  it("devolve as movimentações recentes no formato da interface", async () => {
    const { recentTransactions } = await dashboardOf(userX);

    expect(recentTransactions).toHaveLength(7);
    expect(recentTransactions[0]).toMatchObject({
      date: "2026-11-20",
      type: "income",
      amount: 100000,
    });
  });

  it("devolve só as categorias do próprio usuário", async () => {
    const { categories } = await dashboardOf(userX);

    expect(new Set(categories.map((item) => item.id))).toEqual(
      new Set([
        categoriesX.Moradia.id,
        categoriesX.Lazer.id,
        categoriesX.Salário.id,
      ]),
    );
  });

  it("isolamento: os números de um usuário nunca incluem os do outro", async () => {
    const x = await dashboardOf(userX);
    const y = await dashboardOf(userY);

    expect(y.summary.income).toBe(999999);
    expect(y.summary.expense).toBe(888888);
    expect(y.summary.balance).toBe(999999 - 888888);
    expect(x.summary.income).toBe(100000);

    const idsOfY = new Set(y.recentTransactions.map((item) => item.id));
    expect(x.recentTransactions.some((item) => idsOfY.has(item.id))).toBe(false);

    expect(y.categoryExpenses).toEqual([
      { categoryId: categoriesY.Moradia.id, amount: 888888 },
    ]);
  });
});