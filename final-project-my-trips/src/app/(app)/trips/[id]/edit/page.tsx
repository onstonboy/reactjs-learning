import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ForbiddenState } from "@/components/forbidden-state";
import { TripForm } from "@/components/trip-form";
import { Card } from "@/components/ui/card";
import { can } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { ApiError, getTripById } from "@/lib/data/trips";

export const metadata: Metadata = {
  title: "Edit Trip",
};

export default async function EditTripPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  const { id } = await params;

  if (!session) {
    redirect(`/login?next=/trips/${id}/edit`);
  }

  if (!can(session.role, "trip:update")) {
    return (
      <ForbiddenState message="Only admins can edit trips. You are signed in as a viewer." />
    );
  }

  let trip;
  try {
    trip = await getTripById(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    throw err;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href={`/trips/${trip.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0c2d6b]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to {trip.bookingRef}
        </Link>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#0c2d6b]">
          Edit Trip · {trip.bookingRef}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Update flight schedule, cabin class, or travel notice.
        </p>
      </div>

      <Card className="p-6">
        <TripForm mode="edit" initialTrip={trip} />
      </Card>
    </div>
  );
}
