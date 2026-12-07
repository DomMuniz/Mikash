import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata: Metadata = { title: "Entrar" };

export default function SignInPage() {
  return (
    <AuthCard
      title="Entrar"
      description="Acesse sua conta para ver suas finanças."
      footer={
        <>
          Ainda não tem conta?{" "}
          <Link
            href="/cadastro"
            className="font-semibold text-primary-700 underline-offset-4 hover:underline"
          >
            Criar conta
          </Link>
        </>
      }
    >
      <SignInForm />
    </AuthCard>
  );
}