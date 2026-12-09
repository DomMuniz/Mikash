import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import type { TransactionFilters } from "@/schemas/transaction-filters";
import type { CategoryOption } from "@/types/category";

interface TransactionFilterBarProps {
  filters: TransactionFilters;
  categories: CategoryOption[];
}

export function TransactionFilterBar({ filters, categories }: TransactionFilterBarProps) {
  const expenseCategories = categories.filter((item) => item.type === "EXPENSE");
  const incomeCategories = categories.filter((item) => item.type === "INCOME");

  return (
    <Card>
      <form
        method="get"
        action="/movimentacoes"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
      >
        <TextField
          label="Mês"
          name="mes"
          type="month"
          defaultValue={filters.month ?? ""}
        />
        <SelectField label="Tipo" name="tipo" defaultValue={filters.type ?? ""}>
          <option value="">Todos</option>
          <option value="EXPENSE">Despesas</option>
          <option value="INCOME">Receitas</option>
        </SelectField>
        <SelectField
          label="Categoria"
          name="categoria"
          defaultValue={filters.categoryId ?? ""}
        >
          <option value="">Todas</option>
          <optgroup label="Despesas">
            {expenseCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </optgroup>
          <optgroup label="Receitas">
            {incomeCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </optgroup>
        </SelectField>
        <div className="flex gap-2">
          <Button type="submit">Filtrar</Button>
          <ButtonLink href="/movimentacoes" variant="secondary">
            Limpar
          </ButtonLink>
        </div>
      </form>
    </Card>
  );
}