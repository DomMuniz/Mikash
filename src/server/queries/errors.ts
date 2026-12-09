/** Código de erro do Prisma (ex.: "P2002" = valor repetido, "P2003" = chave estrangeira). */
export function errorCode(error: unknown): string | undefined {
  if (typeof error === "object" && error !== null && "code" in error) {
    return String((error as { code: unknown }).code);
  }
  return undefined;
}