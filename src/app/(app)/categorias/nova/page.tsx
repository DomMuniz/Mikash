import type { Metadata } from "next";
import { CategoryForm } from "@/components/categories/CategoryForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { createCategoryAction } from "@/server/actions/categories";

export const metadata: Metadata = { title: "Nova categoria" };

// Página estática: não lê dados. A rota é protegida pelo proxy (sem cookie, vai para
// /entrar) e a Server Action revalida a sessão antes de gravar.
export default function NewCategoryPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Nova categoria"
        description="Defina o nome e o tipo (o tipo não poderá ser alterado depois)."
      />
      <Card className="max-w-lg">
        <CategoryForm
          action={createCategoryAction}
          submitLabel="Criar categoria"
          pendingLabel="Criando…"
        />
      </Card>
    </div>
  );
}