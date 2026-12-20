import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ForbiddenState } from "@/components/forbidden-state";
import { TripForm } from "@/components/trip-form";
import { Card } from "@/components/ui/card";
import { can } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "New Trip",
};

export default async function NewTripPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?next=/trips/new");
  }

  if (!can(session.role, "trip:create")) {
    return (
      <ForbiddenState message="Only admins can create new trips. You are signed in as a viewer." />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/trips"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0c2d6b]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Trip List
        </Link>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#0c2d6b]">
          Add New Trip
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Enter flight details and passenger preferences below.
        </p>
      </div>

      <Card className="p-6">
        <TripForm mode="create" />
      </Card>
    </div>
  );
}
