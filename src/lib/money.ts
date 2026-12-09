import type { Cents } from "@/types/finance";

/** Maior valor por lançamento: R$ 10.000.000,00 (cabe com folga no inteiro de 32 bits do banco). */
export const MAX_AMOUNT_CENTS: Cents = 1_000_000_000;

const PLAIN = /^\d+(,\d{1,2})?$/;
const WITH_THOUSANDS = /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/;

/**
 * Converte um valor digitado em reais ("1.234,56") para centavos inteiros, sem ponto flutuante.
 * Retorna null se o formato for inválido, o valor for zero ou passar do máximo.
 */
export function parseMoneyToCents(input: string): Cents | null {
  const text = input.replace(/^R\$\s*/i, "").replace(/\s+/g, "");
  if (!PLAIN.test(text) && !WITH_THOUSANDS.test(text)) return null;

  const [integerPart, decimalPart = ""] = text.replace(/\./g, "").split(",");
  const cents = Number(integerPart) * 100 + Number(decimalPart.padEnd(2, "0"));

  if (!Number.isSafeInteger(cents) || cents <= 0 || cents > MAX_AMOUNT_CENTS) {
    return null;
  }
  return cents;
}

/** Centavos -> texto do campo de edição, sem separador de milhar: 123456 -> "1234,56". */
export function centsToInputValue(cents: Cents): string {
  const reais = Math.trunc(cents / 100);
  const rest = String(cents % 100).padStart(2, "0");
  return `${reais},${rest}`;
}