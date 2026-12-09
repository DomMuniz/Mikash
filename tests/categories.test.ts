import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DEFAULT_CATEGORIES } from "@/lib/default-categories";
import {
  createCategory,
  deleteCategory,
  ensureDefaultCategories,
  findCategory,
  listCategories,
  listCategoriesWithUsage,
  renameCategory,
} from "@/server/queries/categories";
import { createTestDb } from "./helpers/db";

const db = createTestDb();
const EMAIL_PREFIX = "categories-test-";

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

async function newCategory(
  userId: string,
  name: string,
  type: "INCOME" | "EXPENSE" = "EXPENSE",
): Promise<string> {
  const result = await createCategory(db, userId, { name, type });
  if (!result.ok) throw new Error(`Não foi possível criar a categoria ${name}.`);
  return result.id;
}

function addTransaction(userId: string, categoryId: string) {
  return db.transaction.create({
    data: {
      userId,
      categoryId,
      type: "EXPENSE",
      amount: 1000,
      description: "Teste",
      date: new Date("2026-11-01T00:00:00Z"),
    },
  });
}

let userA: string;
let userB: string;

// O onDelete: Cascade remove categorias e lançamentos dos usuários de teste.
async function cleanup() {
  await db.user.deleteMany({ where: { email: { startsWith: EMAIL_PREFIX } } });
}

beforeAll(async () => {
  await cleanup();
  userA = await createUser("a");
  userB = await createUser("b");
});

afterAll(async () => {
  await cleanup();
  await db.$disconnect();
});

describe("createCategory", () => {
  it("cria uma categoria do usuário", async () => {
    const id = await newCategory(userA, "Criada");
    expect((await findCategory(db, userA, id))?.name).toBe("Criada");
  });

  it("recusa nome repetido no mesmo tipo", async () => {
    await newCategory(userA, "Pets");
    expect(await createCategory(db, userA, { name: "Pets", type: "EXPENSE" })).toEqual({
      ok: false,
      reason: "duplicate",
    });
  });

  it("aceita o mesmo nome em outro tipo e em outro usuário", async () => {
    await newCategory(userA, "Extra", "EXPENSE");
    const otherType = await createCategory(db, userA, { name: "Extra", type: "INCOME" });
    const otherUser = await createCategory(db, userB, { name: "Extra", type: "EXPENSE" });

    expect(otherType.ok).toBe(true);
    expect(otherUser.ok).toBe(true);
  });
});

describe("renameCategory", () => {
  it("renomeia a categoria do próprio usuário", async () => {
    const id = await newCategory(userA, "Antigo");
    expect(await renameCategory(db, userA, id, "Novo")).toBe("ok");
    expect((await findCategory(db, userA, id))?.name).toBe("Novo");
  });

  it("recusa um nome que já existe no mesmo tipo", async () => {
    await newCategory(userA, "R1");
    const second = await newCategory(userA, "R2");
    expect(await renameCategory(db, userA, second, "R1")).toBe("duplicate");
  });

  it("isolamento: outro usuário não consegue renomear", async () => {
    const id = await newCategory(userA, "Protegida");
    expect(await renameCategory(db, userB, id, "Invadida")).toBe("not_found");
    expect((await findCategory(db, userA, id))?.name).toBe("Protegida");
  });
});

describe("deleteCategory", () => {
  it("exclui uma categoria sem movimentações", async () => {
    const id = await newCategory(userA, "Temporária");
    expect(await deleteCategory(db, userA, id)).toBe("ok");
    expect(await findCategory(db, userA, id)).toBeNull();
  });

  it("recusa excluir categoria com movimentações", async () => {
    const id = await newCategory(userA, "Em uso");
    await addTransaction(userA, id);

    expect(await deleteCategory(db, userA, id)).toBe("in_use");
    expect(await findCategory(db, userA, id)).not.toBeNull();
  });

  it("isolamento: outro usuário não consegue excluir", async () => {
    const id = await newCategory(userA, "Intocável");
    expect(await deleteCategory(db, userB, id)).toBe("not_found");
    expect(await findCategory(db, userA, id)).not.toBeNull();
  });
});

describe("ensureDefaultCategories", () => {
  it("cria as categorias padrão e não duplica se chamada de novo", async () => {
    const userC = await createUser("padrao");

    await ensureDefaultCategories(db, userC);
    await ensureDefaultCategories(db, userC);

    const rows = await listCategories(db, userC);
    expect(rows).toHaveLength(DEFAULT_CATEGORIES.length);
  });
});

describe("listCategoriesWithUsage", () => {
  it("conta as movimentações por categoria e não mistura usuários", async () => {
    const used = await newCategory(userA, "Com uso");
    await newCategory(userA, "Sem uso");
    await addTransaction(userA, used);
    await addTransaction(userA, used);

    const rows = await listCategoriesWithUsage(db, userA);
    const counts = new Map(rows.map((row) => [row.name, row.transactionCount]));
    expect(counts.get("Com uso")).toBe(2);
    expect(counts.get("Sem uso")).toBe(0);

    const idsOfB = new Set((await listCategories(db, userB)).map((row) => row.id));
    expect(rows.some((row) => idsOfB.has(row.id))).toBe(false);
  });
});