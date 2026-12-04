import { redirect } from "next/navigation";

/** A raiz do site leva direto ao dashboard. */
export default function Home() {
  redirect("/dashboard");
}