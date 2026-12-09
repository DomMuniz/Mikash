import type { Metadata } from "next";
import { CategoryList } from "@/components/categories/CategoryList";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { PlusIcon } from "@/components/ui/icons";
import { loadCategories } from "@/server/categories";

export const metadata: Metadata = { title: "Categorias" };

export default async function CategoriesPage() {
  const categories = await loadCategories();
  const expenseCategories = categories.filter((item) => item.type === "EXPENSE");
  const incomeCategories = categories.filter((item) => item.type === "INCOME");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categorias"
        description="Organize suas receitas e despesas."
        action={
          <ButtonLink href="/categorias/nova">
            <PlusIcon className="h-4 w-4" />
            Nova categoria
          </ButtonLink>
        }
      />

      <CategoryList
        title="Despesas"
        description="Para onde vai o seu dinheiro"
        categories={expenseCategories}
      />
      <CategoryList
        title="Receitas"
        description="De onde vem o seu dinheiro"
        categories={incomeCategories}
      />
    </div>
  );
}