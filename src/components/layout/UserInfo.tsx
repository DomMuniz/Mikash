import { Avatar } from "@/components/ui/Avatar";
import type { DemoUser } from "@/types/finance";

export function UserInfo({ user }: { user: DemoUser }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar initials={user.initials} />
      <div className="leading-tight max-md:sr-only">
        <p className="text-sm font-semibold">{user.name}</p>
        <p className="text-xs text-muted">{user.email}</p>
      </div>
    </div>
  );
}