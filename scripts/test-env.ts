import "dotenv/config";
import { db } from "@/server/db";
import { env } from "@/server/env";

async function main() {
  const [row] = await db.$queryRaw<
    { banco: string }[]
  >`SELECT current_database() AS banco`;

  console.log(`Ambiente validado (NODE_ENV=${env.NODE_ENV})`);
  console.log(`Banco: ${row.banco}`);

  await db.$disconnect();
}

main().catch((error) => {
  console.error("Falha no teste de ambiente:", error);
  process.exit(1);
});