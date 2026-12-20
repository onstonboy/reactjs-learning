import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f7f8fa]">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link
            href="/login"
            className="font-serif text-xl font-bold text-[#0c2d6b]"
          >
            SkyBooker
          </Link>
          <span className="text-xs font-medium text-slate-500">
            Next.js Practical Assignment
          </span>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        {children}
      </main>
    </div>
  );
}
