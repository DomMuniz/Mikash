import type { ReactNode } from "react";
import { Brand } from "@/components/layout/Brand";
import { Card } from "@/components/ui/Card";

interface AuthCardProps {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <div className="w-full max-w-md space-y-6">
      <div className="flex justify-center">
        <Brand />
      </div>
      <Card>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted">{description}</p>
        <div className="mt-6">{children}</div>
      </Card>
      <p className="text-center text-sm text-muted">{footer}</p>
    </div>
  );
}