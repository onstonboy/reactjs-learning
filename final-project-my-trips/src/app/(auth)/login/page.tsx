import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { getSafeRedirectPath } from "@/lib/auth/safe-redirect";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Log In",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await getSession();
  const resolvedParams = await searchParams;
  const nextPath = getSafeRedirectPath(resolvedParams.next, "/trips");

  if (session) {
    redirect(nextPath);
  }

  return <LoginForm nextPath={nextPath} />;
}
