import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { BellIcon, LogOutIcon, PlusIcon } from "@/components/ui/icons";
import { signOutAction } from "@/server/actions/auth";
import { Brand } from "./Brand";
import { MobileNav } from "./MobileNav";

export function Header({ userInfo }: { userInfo: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-line bg-surface/90 px-4 backdrop-blur sm:px-6">
      <MobileNav />
      <div className="lg:hidden">
        <Brand />
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        {/* Ações ainda não implementadas (fora da Sprint 01): desabilitadas de propósito. */}
        <div className="hidden sm:block">
          <Button disabled title="Disponível em breve">
            <PlusIcon className="h-4 w-4" />
            Nova movimentação
          </Button>
        </div>
        <IconButton
          label="Notificações (disponível em breve)"
          title="Disponível em breve"
          variant="outline"
          disabled
        >
          <BellIcon className="h-5 w-5" />
        </IconButton>
        {userInfo}
        <form action={signOutAction}>
          <IconButton type="submit" label="Sair" variant="outline">
            <LogOutIcon className="h-5 w-5" />
          </IconButton>
        </form>
      </div>
    </header>
  );
}