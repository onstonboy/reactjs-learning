import { redirect } from "next/navigation";
import { AppNavbar } from "@/components/app-navbar";
import { getSession } from "@/lib/auth/session";

export default async function ProtectedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#f7f8fa]">
      <AppNavbar userName={session.name} role={session.role} />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}
