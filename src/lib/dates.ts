/**
 * Data de hoje ("AAAA-MM-DD") no fuso de São Paulo.
 * Com Cache Components, chame só depois de ler dados dinâmicos (ex.: depois de requireUser).
 */
export function todayInSaoPaulo(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}