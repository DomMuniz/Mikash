import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TransactionFilterBar } from "@/components/transactions/TransactionFilterBar";
import { TransactionManagerList } from "@/components/transactions/TransactionManagerList";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card, CardHeader } from "@/components/ui/Card";
import { PlusIcon } from "@/components/ui/icons";
import { Pagination } from "@/components/ui/Pagination";
import {
  parseTransactionFilters,
  type TransactionFilters,
} from "@/schemas/transaction-filters";
import { loadCategoryOptions, loadTransactions } from "@/server/transactions";

export const metadata: Metadata = { title: "Movimentações" };

/** Endereço de uma página da lista, preservando os filtros. */
function buildHref(filters: TransactionFilters, page: number): string {
  const query = new URLSearchParams();
  if (filters.month) query.set("mes", filters.month);
  if (filters.type) query.set("tipo", filters.type);
  if (filters.categoryId) query.set("categoria", filters.categoryId);
  if (page > 1) query.set("pagina", String(page));

  const text = query.toString();
  return text ? `/movimentacoes?${text}` : "/movimentacoes";
}

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { filters, page } = parseTransactionFilters(await searchParams);
  const [data, categories] = await Promise.all([
    loadTransactions(filters, page),
    loadCategoryOptions(),
  ]);
  const hasFilters = Object.keys(filters).length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Movimentações"
        description="Registre e acompanhe suas receitas e despesas."
        action={
          <ButtonLink href="/movimentacoes/nova">
            <PlusIcon className="h-4 w-4" />
            Nova movimentação
          </ButtonLink>
        }
      />

      <TransactionFilterBar filters={filters} categories={categories} />

      <Card as="section" padding="none">
        <div className="px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
          <CardHeader
            title={hasFilters ? "Resultados do filtro" : "Todas as movimentações"}
            description={`${data.total} ${data.total === 1 ? "movimentação" : "movimentações"}`}
          />
        </div>

        {data.rows.length === 0 ? (
          <div className="border-t border-line px-5 py-8 text-center sm:px-6">
            <p className="text-sm text-muted">
              {hasFilters
                ? "Nenhuma movimentação encontrada com esses filtros."
                : "Você ainda não registrou nenhuma movimentação."}
            </p>
            <div className="mt-4">
              {hasFilters ? (
                <ButtonLink href="/movimentacoes" variant="secondary">
                  Limpar filtros
                </ButtonLink>
              ) : (
                <ButtonLink href="/movimentacoes/nova">Registrar a primeira</ButtonLink>
              )}
            </div>
          </div>
        ) : (
          <>
            <TransactionManagerList rows={data.rows} />
            <Pagination
              page={data.page}
              pageCount={data.pageCount}
              hrefFor={(target) => buildHref(filters, target)}
            />
          </>
        )}
      </Card>
    </div>
  );
}