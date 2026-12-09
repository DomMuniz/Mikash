import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { transactionFormSchema } from "@/schemas/transaction";
import { parseTransactionFilters } from "@/schemas/transaction-filters";

const valid = {
  description: "Mercado",
  amount: "1.234,56",
  date: "2026-11-30",
  categoryId: randomUUID(),
};

describe("transactionFormSchema", () => {
  it("converte o valor para centavos e remove espaços da descrição", () => {
    const result = transactionFormSchema.parse({
      ...valid,
      description: "  Mercado  ",
    });

    expect(result.amount).toBe(123456);
    expect(result.description).toBe("Mercado");
  });

  it("aceita datas reais, inclusive 29 de fevereiro de ano bissexto", () => {
    for (const date of ["2026-02-28", "2028-02-29", "2000-01-01", "2100-12-31"]) {
      expect(transactionFormSchema.safeParse({ ...valid, date }).success).toBe(true);
    }
  });

  it("recusa datas inexistentes, fora do intervalo ou mal formatadas", () => {
    for (const date of ["2026-02-30", "2027-02-29", "1999-12-31", "2101-01-01", "26-11-30", "2026-13-01", ""]) {
      expect(transactionFormSchema.safeParse({ ...valid, date }).success).toBe(false);
    }
  });

  it("recusa valor inválido", () => {
    for (const amount of ["", "abc", "0", "1.23"]) {
      expect(transactionFormSchema.safeParse({ ...valid, amount }).success).toBe(false);
    }
  });

  it("recusa categoria inválida", () => {
    for (const categoryId of ["", "123", "' OR 1=1 --"]) {
      expect(transactionFormSchema.safeParse({ ...valid, categoryId }).success).toBe(false);
    }
  });

  it("recusa descrição vazia ou longa demais", () => {
    expect(transactionFormSchema.safeParse({ ...valid, description: "   " }).success).toBe(false);
    expect(transactionFormSchema.safeParse({ ...valid, description: "a".repeat(81) }).success).toBe(false);
  });
});

describe("parseTransactionFilters", () => {
  it("ignora valores inválidos, sem erro", () => {
    expect(
      parseTransactionFilters({ mes: "2026-13", tipo: "X", categoria: "abc", pagina: "-2" }),
    ).toEqual({ filters: {}, page: 1 });
  });

  it("lê filtros e página válidos", () => {
    const categoryId = randomUUID();

    expect(
      parseTransactionFilters({ mes: "2026-11", tipo: "EXPENSE", categoria: categoryId, pagina: "3" }),
    ).toEqual({
      filters: { month: "2026-11", type: "EXPENSE", categoryId },
      page: 3,
    });
  });

  it("usa o primeiro valor quando o parâmetro se repete", () => {
    expect(parseTransactionFilters({ mes: ["2026-10", "2026-11"] }).filters.month).toBe("2026-10");
  });
});