export default function EditCategoryLoading() {
  return (
    <div className="space-y-6" role="status">
      <span className="sr-only">Carregando…</span>
      <div className="h-8 w-56 animate-pulse rounded-lg bg-line" />
      <div className="h-56 max-w-lg animate-pulse rounded-card bg-line" />
    </div>
  );
}