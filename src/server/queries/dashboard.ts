import "server-only";
import type { PrismaClient } from "@/generated/prisma/client";
import { addMonths, monthRange, toYearMonth } from "@/lib/months";
import type {
  Category,
  CategoryExpense,
  Cents,
  DashboardSummary,
  MonthlyEvolution,
  Transaction,
  TransactionType,
} from "@/types/finance";
import { listRecentTransactions } from "./transactions";

/** Tudo o que o dashboard exibe, já no formato dos componentes da interface. */
export interface DashboardData {
  summary: DashboardSummary;
  evolution: MonthlyEvolution[];
  categoryExpenses: CategoryExpense[];
  categories: Category[];
  recentTransactions: Transaction[];
}

const EVOLUTION_MONTHS = 6;
const RECENT_LIMIT = 8;

/** Banco (INCOME/EXPENSE) -> interface ("income"/"expense"). */
function fromDbType(type: "INCOME" | "EXPENSE"): TransactionType {
  return type === "INCOME" ? "income" : "expense";
}

/** Data do banco (sem hora, em UTC) -> "AAAA-MM-DD". */
function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function startOfDay(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00Z`);
}

interface MonthlyTotalsRow {
  month: string;
  income: bigint | number;
  expense: bigint | number;
}

/** Receitas e despesas por mês no intervalo [start, end), somadas pelo banco. */
function queryMonthlyTotals(
  db: PrismaClient,
  userId: string,
  start: string,
  end: string,
) {
  return db.$queryRaw<MonthlyTotalsRow[]>`
    SELECT to_char("date", 'YYYY-MM') AS month,
           COALESCE(SUM("amount") FILTER (WHERE "type" = 'INCOME'), 0) AS income,
           COALESCE(SUM("amount") FILTER (WHERE "type" = 'EXPENSE'), 0) AS expense
    FROM "transaction"
    WHERE "userId" = ${userId}
      AND "date" >= ${start}::date
      AND "date" < ${end}::date
    GROUP BY 1
    ORDER BY 1`;
}

/** Saldo acumulado de tudo que veio ANTES da data informada. */
async function queryBalanceBefore(
  db: PrismaClient,
  userId: string,
  before: string,
): Promise<Cents> {
  const rows = await db.transaction.groupBy({
    by: ["type"],
    where: { userId, date: { lt: startOfDay(before) } },
    _sum: { amount: true },
  });

  return rows.reduce((total, row) => {
    const amount = row._sum.amount ?? 0;
    return row.type === "INCOME" ? total + amount : total - amount;
  }, 0);
}

/** Despesas por categoria no intervalo [start, end). */
async function queryCategoryExpenses(
  db: PrismaClient,
  userId: string,
  start: string,
  end: string,
): Promise<CategoryExpense[]> {
  const rows = await db.transaction.groupBy({
    by: ["categoryId"],
    where: {
      userId,
      type: "EXPENSE",
      date: { gte: startOfDay(start), lt: startOfDay(end) },
    },
    _sum: { amount: true },
  });

  return rows
    .map((row) => ({ categoryId: row.categoryId, amount: row._sum.amount ?? 0 }))
    .filter((row) => row.amount > 0);
}

/**
 * Dados do dashboard de UM usuário (o `userId` vem sempre da sessão).
 * O mês de referência é o da movimentação mais recente; sem movimentações, retorna null.
 */
export async function getDashboardData(
  db: PrismaClient,
  userId: string,
): Promise<DashboardData | null> {
  const latest = await db.transaction.findFirst({
    where: { userId },
    orderBy: { date: "desc" },
    select: { date: true },
  });
  if (!latest) return null;

  const referenceMonth = toYearMonth(latest.date);
  const months = monthRange(referenceMonth, EVOLUTION_MONTHS);
  const windowStart = `${months[0]}-01`;
  const referenceStart = `${referenceMonth}-01`;
  const windowEnd = `${addMonths(referenceMonth, 1)}-01`;

  const [totals, openingBalance, categoryExpenses, categories, recent] =
    await Promise.all([
      queryMonthlyTotals(db, userId, windowStart, windowEnd),
      queryBalanceBefore(db, userId, windowStart),
      queryCategoryExpenses(db, userId, referenceStart, windowEnd),
      db.category.findMany({ where: { userId } }),
      listRecentTransactions(db, userId, RECENT_LIMIT),
    ]);

  const totalsByMonth = new Map(
    totals.map((row) => [
      row.month,
      { income: Number(row.income), expense: Number(row.expense) },
    ]),
  );

  let balance = openingBalance;
  const evolution: MonthlyEvolution[] = months.map((month) => {
    const { income, expense } = totalsByMonth.get(month) ?? {
      income: 0,
      expense: 0,
    };
    balance += income - expense;
    return { month, income, expense, balance };
  });

  const current = evolution[evolution.length - 1];
  const previous =
    evolution.length > 1 ? evolution[evolution.length - 2] : undefined;

  return {
    summary: {
      period: current.month,
      balance: current.balance,
      income: current.income,
      expense: current.expense,
      previousIncome: previous?.income ?? 0,
      previousExpense: previous?.expense ?? 0,
    },
    evolution,
    categoryExpenses,
    categories: categories.map((category) => ({
      id: category.id,
      name: category.name,
      type: fromDbType(category.type),
    })),
    recentTransactions: recent.map((row) => ({
      id: row.id,
      description: row.description,
      amount: row.amount,
      type: fromDbType(row.type),
      categoryId: row.categoryId,
      date: toIsoDate(row.date),
    })),
  };
}