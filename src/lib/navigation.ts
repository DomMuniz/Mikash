export type NavIconName =
  | "dashboard"
  | "transactions"
  | "categories"
  | "reports"
  | "settings";

export interface NavItem {
  label: string;
  href: string;
  icon: NavIconName;
  /** false = tela ainda não existe; o item aparece como "Em breve", sem link. */
  available: boolean;
}

export const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "dashboard", available: true },
  { label: "Movimentações", href: "/movimentacoes", icon: "transactions", available: false },
  { label: "Categorias", href: "/categorias", icon: "categories", available: false },
  { label: "Relatórios", href: "/relatorios", icon: "reports", available: false },
  { label: "Configurações", href: "/configuracoes", icon: "settings", available: false },
];