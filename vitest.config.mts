import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: [
      {
        find: /^@\//,
        replacement: fileURLToPath(new URL("./src/", import.meta.url)),
      },
      {
        // Fora do Next, "server-only" lança erro de propósito; nos testes usamos um módulo vazio.
        find: "server-only",
        replacement: fileURLToPath(
          new URL("./tests/stubs/server-only.ts", import.meta.url),
        ),
      },
    ],
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // Os testes compartilham o banco mikash_test; rodam um arquivo por vez.
    fileParallelism: false,
  },
});