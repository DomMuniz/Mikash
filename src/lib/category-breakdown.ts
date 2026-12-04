import type { Category, CategoryExpense, Cents } from "@/types/finance";

export interface CategorySlice {
  id: string;
  name: string;
  amount: Cents;
  /** Participação no total (0 a 1). */
  fraction: number;
  /** Onde a fatia começa no círculo (0 a 1). */
  start: number;
  /** Posição na paleta de gráficos (1 a 6). */
  colorIndex: number;
  /** Nomes das categorias reunidas, quando a fatia agrupa várias. */
  includes?: string[];
}

export interface CategoryBreakdown {
  slices: CategorySlice[];
  total: Cents;
}

/** Quantidade de cores disponíveis na paleta de gráficos. */
const MAX_SLICES = 6;

type Entry = Omit<CategorySlice, "fraction" | "start">;

export function buildCategorySlices(
  expenses: CategoryExpense[],
  categories: Category[],
): CategoryBreakdown {
  const names = new Map(categories.map((category) => [category.id, category.name]));

  const sorted = expenses
    .filter((expense) => expense.amount > 0)
    .map((expense) => ({
      id: expense.categoryId,
      name: names.get(expense.categoryId) ?? expense.categoryId,
      amount: expense.amount,
    }))
    .sort((a, b) => b.amount - a.amount);

  const total = sorted.reduce((sum, item) => sum + item.amount, 0);
  if (total === 0) return { slices: [], total: 0 };

  const needsGrouping = sorted.length > MAX_SLICES;
  const visible = needsGrouping ? sorted.slice(0, MAX_SLICES - 1) : sorted;
  const rest = needsGrouping ? sorted.slice(MAX_SLICES - 1) : [];

  const entries: Entry[] = visible.map((item, index) => ({
    ...item,
    colorIndex: index + 1,
  }));

  if (rest.length > 0) {
    entries.push({
      id: "outras-categorias",
      name: "Outras categorias",
      amount: rest.reduce((sum, item) => sum + item.amount, 0),
      colorIndex: MAX_SLICES,
      includes: rest.map((item) => item.name),
    });
  }

  let cursor = 0;
  const slices = entries.map((entry): CategorySlice => {
    const fraction = entry.amount / total;
    const slice = { ...entry, fraction, start: cursor };
    cursor += fraction;
    return slice;
  });

  return { slices, total };
}