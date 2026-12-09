import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import {
  CategoriesIcon,
  DashboardIcon,
  ReportsIcon,
  SettingsIcon,
  TransactionsIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { navItems, type NavIconName } from "@/lib/navigation";

const icons: Record<NavIconName, ComponentType<SVGProps<SVGSVGElement>>> = {
  dashboard: DashboardIcon,
  transactions: TransactionsIcon,
  categories: CategoriesIcon,
  reports: ReportsIcon,
  settings: SettingsIcon,
};

const itemBase =
  "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium";

interface NavListProps {
  /** Caminho atual, para destacar o item ativo; null enquanto ainda não é conhecido. */
  pathname: string | null;
  /** Chamado ao navegar; usado para fechar o menu mobile. */
  onNavigate?: () => void;
}

export function NavList({ pathname, onNavigate }: NavListProps) {
  return (
    <nav aria-label="Navegação principal">
      <ul className="space-y-1">
        {navItems.map((item) => {
          const Icon = icons[item.icon];

          if (!item.available) {
            return (
              <li key={item.href}>
                <span className={cn(itemBase, "text-muted")}>
                  <Icon className="h-5 w-5 shrink-0" />
                  {item.label}
                  <span className="ml-auto rounded-full bg-line px-2 py-0.5 text-xs font-semibold">
                    Em breve
                  </span>
                </span>
              </li>
            );
          }

          const isActive =
            pathname !== null &&
            (pathname === item.href || pathname.startsWith(`${item.href}/`));

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  itemBase,
                  isActive
                    ? "bg-primary-50 font-semibold text-primary-800"
                    : "text-muted hover:bg-background hover:text-foreground",
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}