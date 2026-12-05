import "server-only";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  // URL de conexão com o PostgreSQL (aceita apenas postgres:// ou postgresql://).
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  // Segredo para assinar cookies e tokens de autenticação.
  BETTER_AUTH_SECRET: z
    .string()
    .min(32, "deve ter pelo menos 32 caracteres"),
  // Endereço público da aplicação.
  BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }),
});

function parseEnv() {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    // A mensagem lista só nomes e problemas, nunca os valores recebidos.
    throw new Error(
      `Variáveis de ambiente inválidas ou ausentes:\n${z.prettifyError(result.error)}\nConsulte o arquivo .env.example.`,
    );
  }

  return result.data;
}

export const env = parseEnv();