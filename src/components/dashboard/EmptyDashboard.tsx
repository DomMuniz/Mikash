import { Card } from "@/components/ui/Card";
import { WalletIcon } from "@/components/ui/icons";

export function EmptyDashboard() {
  return (
    <Card className="text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-100 text-primary-800">
        <WalletIcon className="h-6 w-6" />
      </div>
      <h2 className="mt-4 text-lg font-semibold">Nenhuma movimentação ainda</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">
        Assim que houver receitas e despesas registradas, o resumo, os gráficos e
        a lista de movimentações aparecerão aqui. O cadastro de movimentações
        chega nas próximas etapas.
      </p>
    </Card>
  );
}