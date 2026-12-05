import "dotenv/config";
import { randomUUID } from "node:crypto";
import { createPrismaClient } from "@/server/prisma-client";
import { getTestDatabaseUrl } from "./lib/test-db";

const db = createPrismaClient(getTestDatabaseUrl());
const EMAIL_PREFIX = "schema-test-";
const DATE = new Date("2026-11-10T00:00:00Z");

function errorCode(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    return String((error as { code: unknown }).code);
  }
  return "sem código";
}

async function expectFailure(label: string, action: () => Promise<unknown>) {
  try {
    await action();
  } catch (error) {
    console.log(`  ✔ bloqueado: ${label} (${errorCode(error)})`);
    return;
  }
  throw new Error(`FALHOU: deveria ter sido bloqueado: ${label}`);
}

// O onDelete: Cascade remove categorias e lançamentos dos usuários de teste.
async function cleanup() {
  await db.user.deleteMany({ where: { email: { startsWith: EMAIL_PREFIX } } });
}

function createUser(label: string) {
  return db.user.create({
    data: {
      id: randomUUID(),
      name: `Teste ${label}`,
      email: `${EMAIL_PREFIX}${label}-${randomUUID()}@example.com`,
    },
  });
}

async function main() {
  await cleanup();
  const userA = await createUser("a");
  const userB = await createUser("b");

  console.log("Permitido:");
  const categoryA = await db.category.create({
    data: { userId: userA.id, name: "Moradia", type: "EXPENSE" },
  });
  const categoryB = await db.category.create({
    data: { userId: userB.id, name: "Moradia", type: "EXPENSE" },
  });
  console.log("  ✔ mesmo nome de categoria para usuários diferentes");

  await db.transaction.create({
    data: {
      userId: userA.id,
      categoryId: categoryA.id,
      type: "EXPENSE",
      amount: 185000,
      description: "Aluguel",
      date: DATE,
    },
  });
  console.log("  ✔ lançamento válido do próprio usuário");

  console.log("Bloqueado pelo banco:");
  await expectFailure("categoria repetida do mesmo usuário", () =>
    db.category.create({
      data: { userId: userA.id, name: "Moradia", type: "EXPENSE" },
    }),
  );
  await expectFailure("lançamento com categoria de OUTRO usuário", () =>
    db.transaction.create({
      data: {
        userId: userA.id,
        categoryId: categoryB.id,
        type: "EXPENSE",
        amount: 1000,
        description: "Categoria alheia",
        date: DATE,
      },
    }),
  );
  await expectFailure("tipo do lançamento diferente do tipo da categoria", () =>
    db.transaction.create({
      data: {
        userId: userA.id,
        categoryId: categoryA.id,
        type: "INCOME",
        amount: 1000,
        description: "Tipo trocado",
        date: DATE,
      },
    }),
  );
  await expectFailure("valor zero", () =>
    db.transaction.create({
      data: {
        userId: userA.id,
        categoryId: categoryA.id,
        type: "EXPENSE",
        amount: 0,
        description: "Valor zero",
        date: DATE,
      },
    }),
  );
  await expectFailure("valor negativo", () =>
    db.transaction.create({
      data: {
        userId: userA.id,
        categoryId: categoryA.id,
        type: "EXPENSE",
        amount: -500,
        description: "Valor negativo",
        date: DATE,
      },
    }),
  );

  console.log("Remoção em cascata:");
  await db.user.delete({ where: { id: userA.id } });
  const leftoverTransactions = await db.transaction.count({
    where: { userId: userA.id },
  });
  const leftoverCategories = await db.category.count({
    where: { userId: userA.id },
  });
  const categoriesOfB = await db.category.count({ where: { userId: userB.id } });

  if (leftoverTransactions !== 0 || leftoverCategories !== 0) {
    throw new Error("FALHOU: dados do usuário apagado continuaram no banco.");
  }
  if (categoriesOfB !== 1) {
    throw new Error("FALHOU: os dados do outro usuário foram afetados.");
  }
  console.log("  ✔ apagar o usuário A remove os dados dele e preserva os do B");

  console.log("\nTodas as regras do banco funcionaram.");
}

main()
  .catch((error) => {
    console.error("Falha no teste de esquema:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await cleanup();
    await db.$disconnect();
  });