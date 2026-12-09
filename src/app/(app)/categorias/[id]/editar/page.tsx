import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryForm } from "@/components/categories/CategoryForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { renameCategoryAction } from "@/server/actions/categories";
import { loadCategory } from "@/server/categories";

export const metadata: Metadata = { title: "Renomear categoria" };

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const category = await loadCategory(id);

  // Categoria inexistente ou de outra pessoa: mesma resposta (404), sem revelar nada.
  if (!category) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Renomear categoria"
        description="Você pode alterar o nome; o tipo permanece o mesmo."
      />
      <Card className="max-w-lg">
        <CategoryForm
          action={renameCategoryAction.bind(null, category.id)}
          submitLabel="Salvar"
          pendingLabel="Salvando…"
          initialName={category.name}
          lockedType={category.type}
        />
      </Card>
    </div>
  );
}