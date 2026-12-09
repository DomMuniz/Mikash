import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  CATEGORY_NAME_MAX_LENGTH,
  createCategorySchema,
  renameCategorySchema,
} from "@/schemas/category";
import { idSchema } from "@/schemas/common";

describe("createCategorySchema", () => {
  it("remove espaços das pontas do nome", () => {
    const result = createCategorySchema.parse({ name: "  Pets  ", type: "EXPENSE" });
    expect(result.name).toBe("Pets");
  });

  it("recusa nome vazio ou só com espaços", () => {
    expect(createCategorySchema.safeParse({ name: "", type: "EXPENSE" }).success).toBe(false);
    expect(createCategorySchema.safeParse({ name: "   ", type: "EXPENSE" }).success).toBe(false);
  });

  it("aceita o tamanho máximo e recusa acima dele", () => {
    const atLimit = "a".repeat(CATEGORY_NAME_MAX_LENGTH);
    expect(createCategorySchema.safeParse({ name: atLimit, type: "INCOME" }).success).toBe(true);
    expect(createCategorySchema.safeParse({ name: `${atLimit}a`, type: "INCOME" }).success).toBe(false);
  });

  it("recusa tipo desconhecido ou ausente", () => {
    expect(createCategorySchema.safeParse({ name: "Pets", type: "OUTRO" }).success).toBe(false);
    expect(createCategorySchema.safeParse({ name: "Pets", type: "" }).success).toBe(false);
  });
});

describe("renameCategorySchema", () => {
  it("remove espaços e recusa nome vazio", () => {
    expect(renameCategorySchema.parse({ name: " Novo " }).name).toBe("Novo");
    expect(renameCategorySchema.safeParse({ name: "  " }).success).toBe(false);
  });
});

describe("idSchema", () => {
  it("aceita UUID e recusa qualquer outra coisa", () => {
    expect(idSchema.safeParse(randomUUID()).success).toBe(true);
    expect(idSchema.safeParse("123").success).toBe(false);
    expect(idSchema.safeParse("' OR 1=1 --").success).toBe(false);
  });
});