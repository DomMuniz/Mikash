import "server-only";
import type { PrismaClient } from "@/generated/prisma/client";
import { env } from "@/server/env";
import { createPrismaClient } from "@/server/prisma-client";

// Em desenvolvimento o hot reload recarrega os módulos; guardar o cliente em
// globalThis evita criar um novo pool de conexões a cada recarga.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? createPrismaClient(env.DATABASE_URL);

if (env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}