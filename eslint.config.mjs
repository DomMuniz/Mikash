import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Isolamento por usuário: páginas e componentes não acessam o banco diretamente.
    // Os dados vêm de src/server/queries, que sempre filtram pelo usuário da sessão.
    files: ["src/app/**/*.{ts,tsx}", "src/components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@/server/db",
              message:
                "Não acesse o banco direto. Use as consultas de src/server/queries (sempre filtradas pelo usuário da sessão).",
            },
            {
              name: "@/server/prisma-client",
              message:
                "Não crie clientes do banco fora de src/server. Use as consultas de src/server/queries.",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Código gerado pelo Prisma (não é editado nem verificado pelo lint):
    "src/generated/**",
    // Arquivos de ferramentas de editor, que não fazem parte do projeto:
    ".github/**",
  ]),
]);

export default eslintConfig;