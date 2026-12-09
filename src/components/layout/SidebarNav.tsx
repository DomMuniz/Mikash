"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { NavList } from "./NavList";

interface SidebarNavProps {
  /** Chamado ao navegar; usado para fechar o menu mobile. */
  onNavigate?: () => void;
}

function ActiveNavList({ onNavigate }: SidebarNavProps) {
  const pathname = usePathname();
  return <NavList pathname={pathname} onNavigate={onNavigate} />;
}

/**
 * Em rotas com parâmetro (ex.: /categorias/[id]/editar) o caminho só é conhecido
 * em tempo de execução. O Suspense permite pré-renderizar a casca da página com a
 * lista sem destaque; o item ativo aparece assim que o caminho chega.
 */
export function SidebarNav({ onNavigate }: SidebarNavProps) {
  return (
    <Suspense fallback={<NavList pathname={null} onNavigate={onNavigate} />}>
      <ActiveNavList onNavigate={onNavigate} />
    </Suspense>
  );
}