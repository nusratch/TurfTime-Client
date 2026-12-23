import { redirect } from "next/navigation";
import AuthForm from "@/components/auth/AuthForm";
import { safeNext } from "@/lib/safeNext";
import { getCurrentUser } from "@/lib/serverApi";

export const metadata = { title: "Log in | TurfTime" };

export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;
  const nextPath = safeNext(next);

  if (await getCurrentUser()) {
    redirect(nextPath);
  }

  return <AuthForm mode="login" nextPath={nextPath} />;
}
