import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { CurrentUserInfo } from "@/components/layout/CurrentUserInfo";
import { UserInfoSkeleton } from "@/components/layout/UserInfoSkeleton";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell
      userInfo={
        <Suspense fallback={<UserInfoSkeleton />}>
          <CurrentUserInfo />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}