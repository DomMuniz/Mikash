import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";

async function RedirectIfSignedIn() {
  const session = await getSession();

  if (session) {
    redirect("/dashboard");
  }

  return null;
}

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-full flex-1 items-center justify-center px-4 py-10">
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      {children}
    </main>
  );
}