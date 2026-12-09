export interface DefaultCategory {
  name: string;
  type: "INCOME" | "EXPENSE";
}

/** Categorias criadas para toda conta nova (as mesmas da conta de demonstração). */
export const DEFAULT_CATEGORIES: readonly DefaultCategory[] = [
  { name: "Moradia", type: "EXPENSE" },
  { name: "Alimentação", type: "EXPENSE" },
  { name: "Transporte", type: "EXPENSE" },
  { name: "Lazer", type: "EXPENSE" },
  { name: "Saúde", type: "EXPENSE" },
  { name: "Educação", type: "EXPENSE" },
  { name: "Outros", type: "EXPENSE" },
  { name: "Salário", type: "INCOME" },
  { name: "Freelance", type: "INCOME" },
];