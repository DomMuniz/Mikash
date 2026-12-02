import type {
  Category,
  CategoryExpense,
  Cents,
  DashboardSummary,
  DemoUser,
  MonthlyEvolution,
  Transaction,
} from "@/types/finance";

export const DEMO_DATA_NOTICE =
  "Dados demonstrativos: os valores exibidos são fictícios e não representam contas reais.";

/** Converte reais em centavos inteiros, só para facilitar a leitura dos dados abaixo. */
const reais = (value: number): Cents => Math.round(value * 100);

export const demoUser: DemoUser = {
  name: "Usuário Demonstração",
  email: "demo@mikash.app",
  initials: "UD",
};

export const demoCategories: Category[] = [
  { id: "moradia", name: "Moradia", type: "expense" },
  { id: "alimentacao", name: "Alimentação", type: "expense" },
  { id: "transporte", name: "Transporte", type: "expense" },
  { id: "lazer", name: "Lazer", type: "expense" },
  { id: "saude", name: "Saúde", type: "expense" },
  { id: "educacao", name: "Educação", type: "expense" },
  { id: "outros", name: "Outros", type: "expense" },
  { id: "salario", name: "Salário", type: "income" },
  { id: "freelance", name: "Freelance", type: "income" },
];

/** Despesas por categoria no mês de referência (novembro de 2026). */
export const demoCategoryExpenses: CategoryExpense[] = [
  { categoryId: "moradia", amount: reais(1850) },
  { categoryId: "alimentacao", amount: reais(1420.5) },
  { categoryId: "transporte", amount: reais(640) },
  { categoryId: "lazer", amount: reais(560.8) },
  { categoryId: "saude", amount: reais(410) },
  { categoryId: "educacao", amount: reais(320) },
  { categoryId: "outros", amount: reais(190.7) },
];

const novemberExpense = demoCategoryExpenses.reduce(
  (total, item) => total + item.amount,
  0,
);

const OPENING_BALANCE = reais(4200);

const monthlyFlows = [
  { month: "2026-06", income: reais(6850), expense: reais(5120) },
  { month: "2026-07", income: reais(6850), expense: reais(5480) },
  { month: "2026-08", income: reais(7300), expense: reais(5310) },
  { month: "2026-09", income: reais(6850), expense: reais(5890) },
  { month: "2026-10", income: reais(7100), expense: reais(5640) },
  { month: "2026-11", income: reais(7450), expense: novemberExpense },
];

/** Evolução mensal; o saldo acumulado é calculado a partir do saldo inicial. */
export const demoMonthlyEvolution: MonthlyEvolution[] = monthlyFlows.reduce<
  MonthlyEvolution[]
>((accumulated, flow) => {
  const previousBalance = accumulated.at(-1)?.balance ?? OPENING_BALANCE;
  accumulated.push({
    ...flow,
    balance: previousBalance + flow.income - flow.expense,
  });
  return accumulated;
}, []);

const currentMonth = demoMonthlyEvolution[demoMonthlyEvolution.length - 1];
const previousMonth = demoMonthlyEvolution[demoMonthlyEvolution.length - 2];

export const demoSummary: DashboardSummary = {
  period: currentMonth.month,
  balance: currentMonth.balance,
  income: currentMonth.income,
  expense: currentMonth.expense,
  previousIncome: previousMonth.income,
  previousExpense: previousMonth.expense,
};

/** Movimentações recentes, da mais nova para a mais antiga (lista ilustrativa, não soma os totais acima). */
export const demoTransactions: Transaction[] = [
  { id: "tx-01", description: "Supermercado", amount: reais(387.45), type: "expense", categoryId: "alimentacao", date: "2026-11-30" },
  { id: "tx-02", description: "Consulta odontológica", amount: reais(180), type: "expense", categoryId: "saude", date: "2026-11-28" },
  { id: "tx-03", description: "Cinema e jantar", amount: reais(142.8), type: "expense", categoryId: "lazer", date: "2026-11-27" },
  { id: "tx-04", description: "Transporte por aplicativo", amount: reais(36.9), type: "expense", categoryId: "transporte", date: "2026-11-25" },
  { id: "tx-05", description: "Curso online", amount: reais(89.9), type: "expense", categoryId: "educacao", date: "2026-11-22" },
  { id: "tx-06", description: "Projeto freelance", amount: reais(1250), type: "income", categoryId: "freelance", date: "2026-11-18" },
  { id: "tx-07", description: "Aluguel", amount: reais(1850), type: "expense", categoryId: "moradia", date: "2026-11-10" },
  { id: "tx-08", description: "Salário", amount: reais(6200), type: "income", categoryId: "salario", date: "2026-11-05" },
];