import "dotenv/config";
import { createPrismaClient } from "@/server/prisma-client";

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL não definida. Crie o arquivo .env a partir do .env.example.",
    );
  }

  const prisma = createPrismaClient(connectionString);

  try {
    const [row] = await prisma.$queryRaw<
      { usuario: string; banco: string; versao: string }[]
    >`SELECT current_user AS usuario, current_database() AS banco, version() AS versao`;

    console.log("Conexão OK");
    console.log(`Node:    ${process.version}`);
    console.log(`Usuário: ${row.usuario}`);
    console.log(`Banco:   ${row.banco}`);
    console.log(`Versão:  ${row.versao}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Falha no teste de conexão:", error);
  process.exit(1);
});