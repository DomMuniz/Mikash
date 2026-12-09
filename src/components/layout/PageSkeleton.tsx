import { cn } from "@/lib/cn";

/** Esqueleto de carregamento de uma página (título + um bloco). */
export function PageSkeleton({ blockClassName = "h-64" }: { blockClassName?: string }) {
  return (
    <div className="space-y-6" role="status">
      <span className="sr-only">Carregando…</span>
      <div className="h-8 w-56 animate-pulse rounded-lg bg-line" />
      <div className={cn("animate-pulse rounded-card bg-line", blockClassName)} />
    </div>
  );
}