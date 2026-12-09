import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card, CardHeader } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { deleteCategoryAction } from "@/server/actions/categories";

interface CategoryRow {
  id: string;
  name: string;
  transactionCount: number;
}

interface CategoryListProps {
  title: string;
  description: string;
  categories: CategoryRow[];
}

function usageText(count: number): string {
  if (count === 0) return "Sem movimentações";
  return `${count} ${count === 1 ? "movimentação" : "movimentações"}`;
}

export function CategoryList({ title, description, categories }: CategoryListProps) {
  return (
    <Card as="section" padding="none">
      <div className="px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
        <CardHeader title={title} description={description} />
      </div>

      {categories.length === 0 ? (
        <p className="border-t border-line px-5 py-6 text-sm text-muted sm:px-6">
          Nenhuma categoria cadastrada.
        </p>
      ) : (
        <ul className="divide-y divide-line border-t border-line">
          {categories.map((category) => (
            <li
              key={category.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 sm:px-6"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium">{category.name}</p>
                <p className="text-xs text-muted">
                  {usageText(category.transactionCount)}
                </p>
              </div>

              <div className="flex items-center gap-1">
                <ButtonLink
                  href={`/categorias/${category.id}/editar`}
                  variant="ghost"
                  size="sm"
                  aria-label={`Renomear categoria ${category.name}`}
                >
                  Renomear
                </ButtonLink>

                {/* Só categorias sem movimentações podem ser excluídas (o servidor confere de novo). */}
                {category.transactionCount === 0 ? (
                  <ConfirmDialog
                    triggerLabel="Excluir"
                    triggerAriaLabel={`Excluir categoria ${category.name}`}
                    title={`Excluir a categoria "${category.name}"?`}
                    description="Esta ação não pode ser desfeita."
                    confirmLabel="Excluir"
                    pendingLabel="Excluindo…"
                    action={deleteCategoryAction}
                    fields={{ id: category.id }}
                  />
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}