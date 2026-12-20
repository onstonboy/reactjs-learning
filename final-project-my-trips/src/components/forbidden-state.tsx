import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ForbiddenState({
  message = "You do not have permission to view or perform this action.",
}: {
  message?: string;
}) {
  return (
    <div
      role="alert"
      className="mx-auto my-12 max-w-lg rounded-xl border border-amber-200 bg-amber-50/70 p-8 text-center"
    >
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
        <ShieldAlert className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="font-serif text-2xl font-bold text-slate-900">
        403 — Access Restricted
      </h1>
      <p className="mt-2 text-sm text-slate-600">{message}</p>
      <div className="mt-6">
        <Link href="/trips">
          <Button variant="default">Back to My Trips</Button>
        </Link>
      </div>
    </div>
  );
}
