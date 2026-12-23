import { redirect } from "next/navigation";
import AuthForm from "@/components/auth/AuthForm";
import { safeNext } from "@/lib/safeNext";
import { getCurrentUser } from "@/lib/serverApi";

export const metadata = { title: "Sign up | TurfTime" };

export default async function RegisterPage({ searchParams }) {
  const { role, next } = await searchParams;
  const nextPath = safeNext(next);

  if (await getCurrentUser()) {
    redirect(nextPath);
  }

  return (
    <AuthForm
      mode="register"
      defaultRole={role === "owner" ? "owner" : "player"}
      nextPath={nextPath}
    />
  );
}
