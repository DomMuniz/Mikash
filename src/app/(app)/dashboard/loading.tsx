import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";

function Block({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-lg bg-line", className)}
    />
  );
}

export default function DashboardLoading() {
  return (
    <div className="space-y-6" role="status">
      <span className="sr-only">Carregando o dashboard…</span>

      <div className="space-y-2">
        <Block className="h-8 w-40" />
        <Block className="h-4 w-72 max-w-full" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <Card key={item}>
            <Block className="h-4 w-20" />
            <Block className="mt-4 h-8 w-40" />
            <Block className="mt-4 h-5 w-24" />
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <Block className="h-72 w-full" />
        </Card>
        <Card>
          <Block className="h-72 w-full" />
        </Card>
      </div>

      <Card>
        <Block className="h-48 w-full" />
      </Card>
    </div>
  );
}