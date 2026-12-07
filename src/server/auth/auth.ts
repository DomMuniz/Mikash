import "server-only";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/server/db";
import { env } from "@/server/env";
import { createAuth } from "./create-auth";

export const auth = createAuth({
  db,
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  // Permite que Server Actions gravem os cookies de sessão. Deve ser o último plugin.
  plugins: [nextCookies()],
});