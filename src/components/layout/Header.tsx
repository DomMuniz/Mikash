import { BellIcon, PlusIcon } from "@/components/ui/icons";
import type { DemoUser } from "@/types/finance";
import { Brand } from "./Brand";
import { MobileNav } from "./MobileNav";
import { UserInfo } from "./UserInfo";

export function Header({ user }: { user: DemoUser }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-line bg-surface/90 px-4 backdrop-blur sm:px-6">
      <MobileNav />
      <div className="lg:hidden">
        <Brand />
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        {/* Ações ainda não implementadas (fora da Sprint 01): desabilitadas de propósito. */}
        <button
          type="button"
          disabled
          title="Disponível em breve"
          className="hidden h-11 items-center gap-2 rounded-lg bg-primary-600 px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-line disabled:text-muted sm:inline-flex"
        >
          <PlusIcon className="h-4 w-4" />
          Nova movimentação
        </button>
        <button
          type="button"
          disabled
          title="Disponível em breve"
          aria-label="Notificações (disponível em breve)"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line text-muted disabled:cursor-not-allowed"
        >
          <BellIcon className="h-5 w-5" />
        </button>
        <UserInfo user={user} />
      </div>
    </header>
  );
}