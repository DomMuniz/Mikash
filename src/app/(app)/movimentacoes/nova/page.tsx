import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TransactionForm } from "@/components/transactions/TransactionForm";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { todayInSaoPaulo } from "@/lib/dates";
import { createTransactionAction } from "@/server/actions/transactions";
import { requireUser } from "@/server/auth/session";
import { loadCategoryOptions } from "@/server/transactions";

export const metadata: Metadata = { title: "Nova movimentação" };

export default async function NewTransactionPage() {
  await requireUser();
  const categories = await loadCategoryOptions();
  // Depois de ler dados dinâmicos, já é seguro pedir a data atual (Cache Components).
  const today = todayInSaoPaulo();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nova movimentação"
        description="Informe a descrição, o valor, a data e a categoria."
      />

      <Card className="max-w-lg">
        {categories.length === 0 ? (
          <div className="space-y-4">
            <p className="text-sm text-muted">
              Você precisa de pelo menos uma categoria para registrar movimentações.
            </p>
            <ButtonLink href="/categorias/nova">Criar categoria</ButtonLink>
          </div>
        ) : (
          <TransactionForm
            action={createTransactionAction}
            categories={categories}
            submitLabel="Salvar movimentação"
            pendingLabel="Salvando…"
            initial={{ description: "", amount: "", date: today, categoryId: "" }}
          />
        )}
      </Card>
    </div>
  );
}