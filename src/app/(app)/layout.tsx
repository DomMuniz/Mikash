import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { demoUser } from "@/data/demo";

export default function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell user={demoUser}>{children}</AppShell>;
}