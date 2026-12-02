import type { ReactNode } from "react";
import type { DemoUser } from "@/types/finance";
import { DemoNotice } from "./DemoNotice";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

interface AppShellProps {
  user: DemoUser;
  children: ReactNode;
}

export function AppShell({ user, children }: AppShellProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col lg:pl-64">
      <a
        href="#conteudo"
        className="sr-only rounded-lg bg-surface px-4 py-2 text-sm font-semibold text-primary-800 shadow-card focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
      >
        Pular para o conteúdo
      </a>
      <Sidebar />
      <Header user={user} />
      <DemoNotice />
      <main
        id="conteudo"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 focus:outline-none sm:px-6 lg:py-8"
      >
        {children}
      </main>
    </div>
  );
}