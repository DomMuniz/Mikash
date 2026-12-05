import { spawnSync } from "node:child_process";
import { getTestDatabaseUrl } from "./lib/test-db";

const result = spawnSync("npx prisma migrate deploy", {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, DATABASE_URL: getTestDatabaseUrl() },
});

process.exit(result.status ?? 1);