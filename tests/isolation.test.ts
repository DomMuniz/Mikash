import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  findCategory,
  listCategories,
} from "@/server/queries/categories";
import {
  deleteTransaction,
  findTransaction,
  listRecentTransactions,
} from "@/server/queries/transactions";
import { createTestDb } from "./helpers/db";

const db = createTestDb();
const EMAIL_PREFIX = "isolation-test-";

function createUser(label: string) {
  return db.user.create({
    data: {
      id: randomUUID(),
      name: `Usuário ${label}`,
      email: `${EMAIL_PREFIX}${label}-${randomUUID()}@example.com`,
    },
  });
}

async function createUserWithData(label: string) {
  const user = await createUser(label);

  const housing = await db.category.create({
    data: { userId: user.id, name: "Moradia", type: "EXPENSE" },
  });
  const salary = await db.category.create({
    data: { userId: user.id, name: "Salário", type: "INCOME" },
  });

  const rent = await db.transaction.create({
    data: {
      userId: user.id,
      categoryId: housing.id,
      type: "EXPENSE",
      amount: 185000,
      description: `Aluguel ${label}`,
      date: new Date("2026-11-10T00:00:00Z"),
    },
  });
  const pay = await db.transaction.create({
    data: {
      userId: user.id,
      categoryId: salary.id,
      type: "INCOME",
      amount: 620000,
      description: `Salário ${label}`,
      date: new Date("2026-11-05T00:00:00Z"),
    },
  });

  return { user, housing, salary, rent, pay };
}

type Fixture = Awaited<ReturnType<typeof createUserWithData>>;

let a: Fixture;
let b: Fixture;
let emptyUserId: string;

// O onDelete: Cascade remove categorias e lançamentos dos usuários de teste.
async function cleanup() {
  await db.user.deleteMany({ where: { email: { startsWith: EMAIL_PREFIX } } });
}

beforeAll(async () => {
  await cleanup();
  a = await createUserWithData("a");
  b = await createUserWithData("b");
  emptyUserId = (await createUser("vazio")).id;
});

afterAll(async () => {
  await cleanup();
  await db.$disconnect();
});

describe("listRecentTransactions", () => {
  it("devolve só os lançamentos do usuário, do mais recente ao mais antigo", async () => {
    const rows = await listRecentTransactions(db, a.user.id);
    expect(rows.map((row) => row.id)).toEqual([a.rent.id, a.pay.id]);
  });

  it("nunca inclui lançamentos de outro usuário", async () => {
    const rows = await listRecentTransactions(db, b.user.id);
    const ids = rows.map((row) => row.id);

    expect(rows.every((row) => row.userId === b.user.id)).toBe(true);
    expect(ids).not.toContain(a.rent.id);
    expect(ids).not.toContain(a.pay.id);
  });

  it("respeita o limite pedido", async () => {
    const rows = await listRecentTransactions(db, a.user.id, 1);
    expect(rows.map((row) => row.id)).toEqual([a.rent.id]);
  });

  it("traz o nome da categoria do próprio usuário", async () => {
    const [first] = await listRecentTransactions(db, a.user.id, 1);
    expect(first.category.name).toBe("Moradia");
  });

  it("usuário sem dados recebe lista vazia", async () => {
    expect(await listRecentTransactions(db, emptyUserId)).toEqual([]);
  });
});

describe("categorias", () => {
  it("lista só as categorias do próprio usuário", async () => {
    const rows = await listCategories(db, a.user.id);
    expect(new Set(rows.map((row) => row.id))).toEqual(
      new Set([a.housing.id, a.salary.id]),
    );
  });

  it("busca por id: a própria categoria é encontrada", async () => {
    const found = await findCategory(db, a.user.id, a.housing.id);
    expect(found?.id).toBe(a.housing.id);
  });

  it("busca por id: categoria de outro usuário vira 'não encontrada'", async () => {
    expect(await findCategory(db, b.user.id, a.housing.id)).toBeNull();
  });
});

describe("findTransaction", () => {
  it("encontra a própria movimentação", async () => {
    const found = await findTransaction(db, a.user.id, a.rent.id);
    expect(found?.id).toBe(a.rent.id);
  });

  it("movimentação de outro usuário vira 'não encontrada'", async () => {
    expect(await findTransaction(db, b.user.id, a.rent.id)).toBeNull();
  });

  it("id inexistente também vira 'não encontrada'", async () => {
    expect(await findTransaction(db, a.user.id, randomUUID())).toBeNull();
  });
});

describe("deleteTransaction (rodam por último: alteram dados)", () => {
  it("o usuário B não consegue apagar o lançamento do usuário A", async () => {
    const deleted = await deleteTransaction(db, b.user.id, a.rent.id);
    const stillThere = await db.transaction.findUnique({
      where: { id: a.rent.id },
    });

    expect(deleted).toBe(false);
    expect(stillThere).not.toBeNull();
  });

  it("o usuário A apaga o próprio lançamento", async () => {
    expect(await deleteTransaction(db, a.user.id, a.pay.id)).toBe(true);
    expect(await findTransaction(db, a.user.id, a.pay.id)).toBeNull();
  });

  it("os dados do usuário B continuam intactos", async () => {
    const rows = await listRecentTransactions(db, b.user.id);
    expect(rows).toHaveLength(2);
  });
});