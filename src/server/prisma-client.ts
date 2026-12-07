import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

/**
 * Cria um PrismaClient conectado ao PostgreSQL via driver adapter (obrigatório no Prisma 7).
 * A URL vem por parâmetro; o singleton usado pela aplicação será criado na entrega 2.2.
 */
export function createPrismaClient(connectionString: string): PrismaClient {
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}