import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { TransactionForm } from "@/components/transactions/TransactionForm";
import { Card } from "@/components/ui/Card";
import { centsToInputValue } from "@/lib/money";
import { updateTransactionAction } from "@/server/actions/transactions";
import { loadCategoryOptions, loadTransaction } from "@/server/transactions";

export const metadata: Metadata = { title: "Editar movimentação" };

export default async function EditTransactionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [transaction, categories] = await Promise.all([
    loadTransaction(id),
    loadCategoryOptions(),
  ]);

  // Inexistente ou de outra pessoa: mesma resposta (404), sem revelar nada.
  if (!transaction) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Editar movimentação"
        description="Altere os dados e salve."
      />

      <Card className="max-w-lg">
        <TransactionForm
          action={updateTransactionAction.bind(null, transaction.id)}
          categories={categories}
          submitLabel="Salvar alterações"
          pendingLabel="Salvando…"
          initial={{
            description: transaction.description,
            amount: centsToInputValue(transaction.amount),
            date: transaction.date,
            categoryId: transaction.categoryId,
          }}
        />
      </Card>
    </div>
  );
}