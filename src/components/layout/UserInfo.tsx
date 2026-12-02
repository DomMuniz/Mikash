import type { DemoUser } from "@/types/finance";

export function UserInfo({ user }: { user: DemoUser }) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-800"
      >
        {user.initials}
      </span>
      <div className="leading-tight max-md:sr-only">
        <p className="text-sm font-semibold">{user.name}</p>
        <p className="text-xs text-muted">{user.email}</p>
      </div>
    </div>
  );
}