import "dotenv/config";
import { createPrismaClient } from "@/server/prisma-client";
import { getTestDatabaseUrl } from "../../scripts/lib/test-db";

export function createTestDb() {
  return createPrismaClient(getTestDatabaseUrl());
}