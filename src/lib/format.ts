import type { Cents } from "@/types/finance";

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const compactCurrency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  notation: "compact",
  maximumFractionDigits: 1,
});

const percent = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  maximumFractionDigits: 1,
});

const dateShort = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const dateLong = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const monthShort = new Intl.DateTimeFormat("pt-BR", {
  month: "short",
  timeZone: "UTC",
});

const monthLong = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** 123456 -> "R$ 1.234,56" */
export function formatCurrency(cents: Cents): string {
  return currency.format(cents / 100);
}

/** 123456 -> "R$ 1,2 mil" (para eixos de gráfico) */
export function formatCompactCurrency(cents: Cents): string {
  return compactCurrency.format(cents / 100);
}

/** Valor com sinal explícito, para não depender só de cor: "+R$ 10,00" / "−R$ 10,00". */
export function formatSignedCurrency(cents: Cents): string {
  const sign = cents > 0 ? "+" : cents < 0 ? "−" : "";
  return `${sign}${formatCurrency(Math.abs(cents))}`;
}

/** Fração -> percentual: 0.1234 -> "12,3%" */
export function formatPercent(fraction: number): string {
  return percent.format(fraction);
}

/** "2026-11-30" -> "30 de nov." (short) ou "30 de novembro de 2026" (long) */
export function formatDate(isoDate: string, variant: "short" | "long" = "short"): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  return (variant === "short" ? dateShort : dateLong).format(date);
}

/** "2026-11" -> "nov." (short) ou "novembro de 2026" (long) */
export function formatMonth(yearMonth: string, variant: "short" | "long" = "short"): string {
  const date = new Date(`${yearMonth}-01T00:00:00Z`);
  return (variant === "short" ? monthShort : monthLong).format(date);
}

/** Fração com sinal explícito: 0.049 -> "+4,9%", -0.044 -> "−4,4%", 0 -> "0%". */
export function formatSignedPercent(fraction: number): string {
  const sign = fraction > 0 ? "+" : fraction < 0 ? "−" : "";
  return `${sign}${percent.format(Math.abs(fraction))}`;
}