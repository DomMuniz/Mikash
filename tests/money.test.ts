import { describe, expect, it } from "vitest";
import {
  centsToInputValue,
  MAX_AMOUNT_CENTS,
  parseMoneyToCents,
} from "@/lib/money";

describe("parseMoneyToCents", () => {
  it.each<[string, number]>([
    ["1.234,56", 123456],
    ["1234,56", 123456],
    ["1234", 123400],
    ["1.234", 123400],
    ["0,5", 50],
    ["0,05", 5],
    ["10,5", 1050],
    ["R$ 25,90", 2590],
    ["10.000.000,00", MAX_AMOUNT_CENTS],
  ])("aceita %s", (input, expected) => {
    expect(parseMoneyToCents(input)).toBe(expected);
  });

  it.each([
    "",
    "abc",
    "1,234,56",
    "12,345",
    "-5",
    "1.23",
    "12.5",
    "1.2345,00",
    "0",
    "0,00",
    "10.000.000,01",
  ])("recusa %j", (input) => {
    expect(parseMoneyToCents(input)).toBeNull();
  });
});

describe("centsToInputValue", () => {
  it("formata para o campo de edição, sem separador de milhar", () => {
    expect(centsToInputValue(123456)).toBe("1234,56");
    expect(centsToInputValue(5)).toBe("0,05");
    expect(centsToInputValue(185000)).toBe("1850,00");
  });

  it("é o inverso de parseMoneyToCents", () => {
    for (const cents of [1, 99, 100, 1050, 123456, 1_000_000_000]) {
      expect(parseMoneyToCents(centsToInputValue(cents))).toBe(cents);
    }
  });
});