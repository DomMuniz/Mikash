import "dotenv/config";
import { randomUUID } from "node:crypto";
import { createAuth } from "@/server/auth/create-auth";
import { createPrismaClient } from "@/server/prisma-client";
import { getTestDatabaseUrl } from "./lib/test-db";

const db = createPrismaClient(getTestDatabaseUrl());
const auth = createAuth({
  db,
  // Segredo fictício, só para este teste (o banco é o mikash_test).
  secret: "segredo-de-teste-apenas-para-scripts-0123456789",
  baseURL: "http://localhost:3000",
});

const EMAIL_PREFIX = "auth-test-";
const PASSWORD = "senha-segura-de-teste-123";

function newEmail() {
  return `${EMAIL_PREFIX}${randomUUID()}@example.com`;
}

/** Executa a ação, exige que ela seja recusada e devolve a mensagem de erro. */
async function refusalMessage(action: () => Promise<unknown>): Promise<string> {
  try {
    await action();
  } catch (error) {
    const body = (error as { body?: { message?: string } }).body;
    return body?.message ?? (error instanceof Error ? error.message : String(error));
  }
  throw new Error("FALHOU: a operação deveria ter sido recusada.");
}

function cookieHeaderFrom(headers: Headers): string {
  return headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

// O onDelete: Cascade remove sessões e contas dos usuários de teste.
async function cleanup() {
  await db.user.deleteMany({ where: { email: { startsWith: EMAIL_PREFIX } } });
}

async function main() {
  await cleanup();
  const email = newEmail();

  console.log("Cadastro:");
  const signUp = await auth.api.signUpEmail({
    body: { name: "Teste Auth", email, password: PASSWORD },
  });
  console.log("  ✔ cadastro criou o usuário");

  const account = await db.account.findFirst({
    where: { userId: signUp.user.id },
  });
  if (
    !account ||
    account.providerId !== "credential" ||
    !account.password ||
    account.password === PASSWORD
  ) {
    throw new Error("FALHOU: a senha não foi guardada como hash.");
  }
  console.log("  ✔ senha guardada apenas como hash (provedor credential)");

  console.log("Recusado:");
  await refusalMessage(() =>
    auth.api.signUpEmail({
      body: { name: "Outro", email, password: PASSWORD },
    }),
  );
  console.log("  ✔ cadastro com e-mail repetido");

  await refusalMessage(() =>
    auth.api.signUpEmail({
      body: { name: "Senha curta", email: newEmail(), password: "curta123" },
    }),
  );
  console.log("  ✔ senha curta demais");

  const wrongPassword = await refusalMessage(() =>
    auth.api.signInEmail({ body: { email, password: "senha-errada-123456" } }),
  );
  const unknownEmail = await refusalMessage(() =>
    auth.api.signInEmail({ body: { email: newEmail(), password: PASSWORD } }),
  );
  if (wrongPassword !== unknownEmail) {
    throw new Error(
      "FALHOU: mensagens diferentes revelariam se o e-mail existe.",
    );
  }
  console.log("  ✔ senha errada e e-mail inexistente recebem a MESMA mensagem");

  console.log("Sessão:");
  const { headers: signInHeaders } = await auth.api.signInEmail({
    body: { email, password: PASSWORD },
    returnHeaders: true,
  });
  const cookie = cookieHeaderFrom(signInHeaders);

  const session = await auth.api.getSession({ headers: new Headers({ cookie }) });
  if (session?.user.email !== email) {
    throw new Error("FALHOU: a sessão não foi reconhecida.");
  }
  console.log("  ✔ login devolve cookie e a sessão é reconhecida");

  await auth.api.signOut({ headers: new Headers({ cookie }) });
  const afterSignOut = await auth.api.getSession({
    headers: new Headers({ cookie }),
  });
  if (afterSignOut !== null) {
    throw new Error("FALHOU: o cookie continuou valendo depois de sair.");
  }
  console.log("  ✔ depois de sair, o mesmo cookie deixa de valer");

  console.log("\nTodas as regras de autenticação funcionaram.");
}

main()
  .catch((error) => {
    console.error("Falha no teste de autenticação:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await cleanup();
    await db.$disconnect();
  });