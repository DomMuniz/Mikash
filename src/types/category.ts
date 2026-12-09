/** Categoria no formato usado pelos formulários e filtros. */
export interface CategoryOption {
  id: string;
  name: string;
  type: "INCOME" | "EXPENSE";
}