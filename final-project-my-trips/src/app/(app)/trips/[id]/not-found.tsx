import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TripNotFound() {
  return (
    <div className="mx-auto my-12 max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[#0c2d6b]">
        <Compass className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="font-serif text-2xl font-bold text-slate-900">
        404 — Trip Not Found
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        The booking you are looking for does not exist or may have been deleted.
      </p>
      <div className="mt-6">
        <Link href="/trips">
          <Button>Back to Trip List</Button>
        </Link>
      </div>
    </div>
  );
}
