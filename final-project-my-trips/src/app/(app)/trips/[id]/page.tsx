import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Plane,
  ShieldCheck,
  Users,
} from "lucide-react";
import { TripDetailActions } from "@/components/trip-detail-actions";
import { TripStatusBadge } from "@/components/trip-status-badge";
import { Card } from "@/components/ui/card";
import { can } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { ApiError, getTripById } from "@/lib/data/trips";
import { formatFlightDate, formatFlightTime, formatShortDay } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const trip = await getTripById(id);
    return {
      title: `${trip.bookingRef} · ${trip.origin} to ${trip.destination}`,
    };
  } catch {
    return { title: "Trip Not Found" };
  }
}

export default async function TripDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  const { id } = await params;
  if (!session) {
    redirect(`/login?next=/trips/${id}`);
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

  const canEdit = can(session.role, "trip:update");
  const canDelete = can(session.role, "trip:delete");
  const canChangeStatus = can(session.role, "trip:status");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/trips"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0c2d6b]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Trip List
        </Link>

        <TripDetailActions
          trip={trip}
          canEdit={canEdit}
          canDelete={canDelete}
          canChangeStatus={canChangeStatus}
        />
      </div>

      <Card className="overflow-hidden">
        <div className="relative h-52 w-full sm:h-64">
          <Image
            src={trip.coverImage}
            alt={trip.tripTitle}
            fill
            priority
            sizes="(max-width: 896px) 100vw, 896px"
            className="object-cover"
          />
          <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-6 text-white">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold tracking-wider backdrop-blur">
                BOOKING REF: {trip.bookingRef}
              </span>
              <TripStatusBadge status={trip.status} />
            </div>

            <div>
              <h1 className="font-serif text-3xl font-bold">{trip.tripTitle}</h1>
              <p className="mt-1 text-sm text-slate-200">
                {trip.flightNumber} · {trip.aircraft}
              </p>
            </div>
          </div>
        </div>

        {trip.noticeMessage && (
          <div className="flex items-start gap-3 border-b border-amber-200 bg-[#fdf6e7] px-6 py-4 text-sm text-slate-700">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-slate-900">Important Travel Notice</p>
              <p className="mt-0.5">{trip.noticeMessage}</p>
            </div>
          </div>
        )}

        <div className="grid gap-6 p-6 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase text-slate-500">
              Departure
            </p>
            <p className="mt-1 text-3xl font-bold text-[#0c2d6b]">{trip.origin}</p>
            <p className="text-sm font-medium text-slate-800">{trip.originCity}</p>
            <p className="mt-2 text-lg font-bold text-slate-900">
              {formatFlightTime(trip.departureDate)}
            </p>
            <p className="text-xs text-slate-500">
              {formatShortDay(trip.departureDate)} · {formatFlightDate(trip.departureDate)}
            </p>
          </div>

          <div className="flex flex-col items-center justify-center border-y border-slate-100 py-4 sm:border-x sm:border-y-0">
            <Plane className="h-7 w-7 text-[#0c2d6b]" aria-hidden="true" />
            <p className="mt-2 text-sm font-semibold text-slate-900">
              {trip.flightNumber}
            </p>
            <p className="text-xs text-slate-500">{trip.aircraft}</p>
          </div>

          <div className="sm:text-right">
            <p className="text-xs font-medium uppercase text-slate-500">
              Arrival
            </p>
            <p className="mt-1 text-3xl font-bold text-[#0c2d6b]">
              {trip.destination}
            </p>
            <p className="text-sm font-medium text-slate-800">
              {trip.destinationCity}
            </p>
            <p className="mt-2 text-lg font-bold text-slate-900">
              {formatFlightTime(trip.arrivalDate)}
            </p>
            <p className="text-xs text-slate-500">
              {formatShortDay(trip.arrivalDate)} · {formatFlightDate(trip.arrivalDate)}
            </p>
          </div>
        </div>

        <div className="grid gap-4 border-t border-slate-100 bg-slate-50 px-6 py-4 text-sm sm:grid-cols-3">
          <div className="flex items-center gap-2 text-slate-700">
            <Users className="h-4 w-4 text-[#0c2d6b]" aria-hidden="true" />
            <span>
              <strong>{trip.passengers}</strong> passenger(s) ·{" "}
              <span className="capitalize">
                {trip.cabinClass.replace("_", " ")}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-slate-700">
            <ShieldCheck className="h-4 w-4 text-[#0c2d6b]" aria-hidden="true" />
            <span>
              Priority Check-In:{" "}
              <strong>{trip.priorityCheckIn ? "Enabled" : "Standard"}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2 text-slate-500 sm:justify-end">
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>Updated {formatFlightDate(trip.updatedAt)}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
