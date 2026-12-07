export function UserInfoSkeleton() {
  return (
    <div className="flex items-center gap-3" aria-hidden="true">
      <div className="h-10 w-10 animate-pulse rounded-full bg-line" />
      <div className="space-y-1.5 max-md:hidden">
        <div className="h-3.5 w-28 animate-pulse rounded bg-line" />
        <div className="h-3 w-36 animate-pulse rounded bg-line" />
      </div>
    </div>
  );
}