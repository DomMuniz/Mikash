"use client";

import { useRef, useState } from "react";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { Brand } from "./Brand";
import { SidebarNav } from "./SidebarNav";

export function MobileNav() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  function openMenu() {
    dialogRef.current?.showModal();
    setIsOpen(true);
  }

  function closeMenu() {
    dialogRef.current?.close();
  }

  return (
    <>
      <button
        type="button"
        onClick={openMenu}
        aria-label="Abrir menu de navegação"
        aria-expanded={isOpen}
        aria-controls="menu-mobile"
        className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-foreground hover:bg-background lg:hidden"
      >
        <MenuIcon className="h-6 w-6" />
      </button>

      {/* "open:flex" (e não "flex") evita que o menu apareça sempre: o <dialog> fechado precisa continuar com display:none. */}
      <dialog
        id="menu-mobile"
        ref={dialogRef}
        aria-label="Menu de navegação"
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          // Clique no fundo escurecido (o próprio <dialog>) fecha o menu.
          if (event.target === event.currentTarget) closeMenu();
        }}
        className="left-0 top-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] border-0 bg-surface p-0 text-foreground shadow-xl backdrop:bg-foreground/40 open:flex open:flex-col"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
          <Brand onClick={closeMenu} />
          <button
            type="button"
            onClick={closeMenu}
            aria-label="Fechar menu de navegação"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-muted hover:bg-background"
          >
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          <SidebarNav onNavigate={closeMenu} />
        </div>
      </dialog>
    </>
  );
}