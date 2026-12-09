import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createTransaction,
  findTransaction,
  listTransactions,
  updateTransaction,
} from "@/server/queries/transactions";
import { createTestDb } from "./helpers/db";

const db = createTestDb();
const EMAIL_PREFIX = "transactions-test-";

async function createUser(label: string): Promise<string> {
  const user = await db.user.create({
    data: {
      id: randomUUID(),
      name: `Usuário ${label}`,
      email: `${EMAIL_PREFIX}${label}-${randomUUID()}@example.com`,
    },
  });
  return user.id;
}

function createCategory(
  userId: string,
  name: string,
  type: "INCOME" | "EXPENSE",
) {
  return db.category.create({ data: { userId, name, type } });
}

const input = (categoryId: string) => ({
  categoryId,
  amount: 12345,
  description: "Teste",
  date: "2026-11-15",
});

let userA: string;
let userB: string;
let expenseA: string;
let incomeA: string;
let expenseB: string;

// O onDelete: Cascade remove categorias e lançamentos dos usuários de teste.
async function cleanup() {
  await db.user.deleteMany({ where: { email: { startsWith: EMAIL_PREFIX } } });
}

beforeAll(async () => {
  await cleanup();
  userA = await createUser("a");
  userB = await createUser("b");
  expenseA = (await createCategory(userA, "Moradia", "EXPENSE")).id;
  incomeA = (await createCategory(userA, "Salário", "INCOME")).id;
  expenseB = (await createCategory(userB, "Moradia", "EXPENSE")).id;
});

afterAll(async () => {
  await cleanup();
  await db.$disconnect();
});

describe("createTransaction", () => {
  it("o tipo da movimentação vem da categoria", async () => {
    const expense = await createTransaction(db, userA, input(expenseA));
    const income = await createTransaction(db, userA, input(incomeA));
    if (!expense.ok || !income.ok) throw new Error("Deveriam ter sido criadas.");

    expect((await findTransaction(db, userA, expense.id))?.type).toBe("EXPENSE");
    expect((await findTransaction(db, userA, income.id))?.type).toBe("INCOME");
  });

  it("guarda valor em centavos e data sem hora", async () => {
    const created = await createTransaction(db, userA, input(expenseA));
    if (!created.ok) throw new Error("Deveria ter sido criada.");

    const row = await findTransaction(db, userA, created.id);
    expect(row?.amount).toBe(12345);
    expect(row?.date.toISOString().slice(0, 10)).toBe("2026-11-15");
  });

  it("isolamento: recusa categoria de OUTRO usuário", async () => {
    expect(await createTransaction(db, userA, input(expenseB))).toEqual({
      ok: false,
      reason: "invalid_category",
    });
  });

  it("recusa categoria inexistente", async () => {
    expect(await createTransaction(db, userA, input(randomUUID()))).toEqual({
      ok: false,
      reason: "invalid_category",
    });
  });
});

describe("updateTransaction", () => {
  it("altera os dados e o tipo acompanha a nova categoria", async () => {
    const created = await createTransaction(db, userA, input(expenseA));
    if (!created.ok) throw new Error("Deveria ter sido criada.");

    const result = await updateTransaction(db, userA, created.id, {
      categoryId: incomeA,
      amount: 99900,
      description: "Alterada",
      date: "2026-12-01",
    });

    const row = await findTransaction(db, userA, created.id);
    expect(result).toBe("ok");
    expect(row).toMatchObject({
      type: "INCOME",
      amount: 99900,
      description: "Alterada",
      categoryId: incomeA,
    });
    expect(row?.date.toISOString().slice(0, 10)).toBe("2026-12-01");
  });

  it("isolamento: outro usuário não consegue editar", async () => {
    const created = await createTransaction(db, userA, input(expenseA));
    if (!created.ok) throw new Error("Deveria ter sido criada.");

    const result = await updateTransaction(db, userB, created.id, {
      ...input(expenseB),
      description: "Invadida",
    });

    expect(result).toBe("not_found");
    expect((await findTransaction(db, userA, created.id))?.description).toBe("Teste");
  });

  it("isolamento: recusa trocar para a categoria de outro usuário", async () => {
    const created = await createTransaction(db, userA, input(expenseA));
    if (!created.ok) throw new Error("Deveria ter sido criada.");

    expect(await updateTransaction(db, userA, created.id, input(expenseB))).toBe(
      "invalid_category",
    );
    expect((await findTransaction(db, userA, created.id))?.categoryId).toBe(expenseA);
  });
});

describe("listTransactions", () => {
  it("pagina, ordena do mais recente ao mais antigo e ajusta páginas fora do limite", async () => {
    const userC = await createUser("lista");
    const category = await createCategory(userC, "Mercado", "EXPENSE");

    await db.transaction.createMany({
      data: Array.from({ length: 45 }, (_, index) => ({
        userId: userC,
        categoryId: category.id,
        type: "EXPENSE" as const,
        amount: 1000 + index,
        description: `Item ${index}`,
        date: new Date(Date.UTC(2026, 10, (index % 28) + 1)),
      })),
    });

    const first = await listTransactions(db, userC, {}, 1);
    expect(first.total).toBe(45);
    expect(first.pageCount).toBe(3);
    expect(first.rows).toHaveLength(20);

    const times = first.rows.map((row) => row.date.getTime());
    expect([...times].sort((a, b) => b - a)).toEqual(times);

    expect((await listTransactions(db, userC, {}, 3)).rows).toHaveLength(5);
    expect((await listTransactions(db, userC, {}, 99)).page).toBe(3);
  });

  it("filtra por mês, tipo e categoria", async () => {
    const userD = await createUser("filtros");
    const expense = await createCategory(userD, "Gastos", "EXPENSE");
    const income = await createCategory(userD, "Ganhos", "INCOME");

    await db.transaction.createMany({
      data: [
        { userId: userD, categoryId: expense.id, type: "EXPENSE", amount: 1000, description: "Out gasto", date: new Date("2026-10-10T00:00:00Z") },
        { userId: userD, categoryId: expense.id, type: "EXPENSE", amount: 2000, description: "Nov gasto", date: new Date("2026-11-10T00:00:00Z") },
        { userId: userD, categoryId: income.id, type: "INCOME", amount: 5000, description: "Nov ganho", date: new Date("2026-11-20T00:00:00Z") },
      ],
    });

    const november = await listTransactions(db, userD, { month: "2026-11" }, 1);
    expect(november.rows.map((row) => row.description)).toEqual(["Nov ganho", "Nov gasto"]);

    const onlyIncome = await listTransactions(db, userD, { type: "INCOME" }, 1);
    expect(onlyIncome.rows.map((row) => row.description)).toEqual(["Nov ganho"]);

    expect((await listTransactions(db, userD, { categoryId: expense.id }, 1)).total).toBe(2);

    const empty = await listTransactions(db, userD, { month: "2026-09" }, 1);
    expect(empty.total).toBe(0);
    expect(empty.pageCount).toBe(1);
  });

  it("isolamento: a lista de um usuário nunca inclui lançamentos de outro", async () => {
    const created = await createTransaction(db, userA, input(expenseA));
    if (!created.ok) throw new Error("Deveria ter sido criada.");

    const listOfB = await listTransactions(db, userB, {}, 1);
    expect(listOfB.rows.some((row) => row.id === created.id)).toBe(false);
  });
});