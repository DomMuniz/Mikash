import { betterAuth, type BetterAuthPlugin } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import type { PrismaClient } from "@/generated/prisma/client";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/lib/auth-rules";

interface CreateAuthOptions {
  db: PrismaClient;
  secret: string;
  baseURL: string;
  plugins?: BetterAuthPlugin[];
}

export function createAuth({
  db,
  secret,
  baseURL,
  plugins = [],
}: CreateAuthOptions) {
  return betterAuth({
    secret,
    baseURL,
    database: prismaAdapter(db, { provider: "postgresql" }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: PASSWORD_MIN_LENGTH,
      maxPasswordLength: PASSWORD_MAX_LENGTH,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // sessão válida por 7 dias
      updateAge: 60 * 60 * 24, // renovada no máximo 1 vez por dia
    },
    plugins,
  });
}