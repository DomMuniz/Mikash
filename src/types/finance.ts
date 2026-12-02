/** Valor monetário em centavos, sempre inteiro (R$ 12,34 = 1234). */
export type Cents = number;

export type TransactionType = "income" | "expense";

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
}

export interface Transaction {
  id: string;
  description: string;
  /** Sempre positivo; o sentido (entrada/saída) vem de `type`. */
  amount: Cents;
  type: TransactionType;
  categoryId: string;
  /** Data no formato "AAAA-MM-DD". */
  date: string;
}

export interface CategoryExpense {
  categoryId: string;
  amount: Cents;
}

export interface MonthlyEvolution {
  /** Mês no formato "AAAA-MM". */
  month: string;
  income: Cents;
  expense: Cents;
  /** Saldo acumulado ao final do mês. */
  balance: Cents;
}

export interface DashboardSummary {
  /** Mês de referência no formato "AAAA-MM". */
  period: string;
  balance: Cents;
  income: Cents;
  expense: Cents;
  previousIncome: Cents;
  previousExpense: Cents;
}

export interface DemoUser {
  name: string;
  email: string;
  initials: string;
}