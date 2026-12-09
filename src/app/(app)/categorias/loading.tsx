export default function CategoriesLoading() {
  return (
    <div className="space-y-6" role="status">
      <span className="sr-only">Carregando…</span>
      <div className="h-8 w-48 animate-pulse rounded-lg bg-line" />
      <div className="h-64 animate-pulse rounded-card bg-line" />
    </div>
  );
}