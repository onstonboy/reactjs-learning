import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertCircle, ArrowRight, Plane } from "lucide-react";
import { TripStatusBadge } from "@/components/trip-status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getSession } from "@/lib/auth/session";
import { getTodayTrips } from "@/lib/data/trips";
import { formatFlightTime, formatShortDay } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Today's Flights",
};

/**
 * Inspired by Screenshot 2 ("Today" tab):
 * Shows active/upcoming flights in a boarding-pass style card with
 * scheduled departure/arrival times and travel notices.
 */
export default async function TodayTripsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?next=/trips/today");
  }

  const trips = await getTodayTrips();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#0c2d6b]">Today</h1>
        <p className="mt-1 text-sm text-slate-500">
          Active and upcoming departures ready for boarding or check-in.
        </p>
      </div>

      {trips.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-slate-600">No upcoming or checked-in flights right now.</p>
          <Link href="/trips" className="mt-4 inline-block">
            <Button variant="outline">Back to Trip List</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {trips.map((trip) => (
            <Card key={trip.id} className="overflow-hidden">
              <div className="relative h-56 w-full">
                <Image
                  src={trip.coverImage}
                  alt={trip.tripTitle}
                  fill
                  sizes="(max-width: 768px) 100vw, 560px"
                  className="object-cover"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/45 p-6 text-center text-white">
                  <p className="text-xs font-semibold uppercase tracking-widest text-amber-200">
                    {trip.tripTitle}
                  </p>
                  <p className="text-sm font-medium text-slate-200">
                    {trip.bookingRef}
                  </p>

                  <div className="mt-3 flex items-center gap-4 text-3xl font-bold tracking-wide">
                    <span>{trip.origin}</span>
                    <Plane className="h-6 w-6 text-amber-300" aria-hidden="true" />
                    <span>{trip.destination}</span>
                  </div>

                  <p className="mt-2 text-sm font-medium text-slate-100">
                    {trip.flightNumber} · {trip.aircraft}
                  </p>
                </div>
              </div>

              {trip.noticeMessage && (
                <div className="flex items-start gap-2.5 border-b border-amber-200 bg-[#fdf6e7] px-5 py-3 text-xs text-slate-700">
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                    aria-hidden="true"
                  />
                  <p>{trip.noticeMessage}</p>
                </div>
              )}

              <div className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="text-xs text-slate-500">Scheduled</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {formatFlightTime(trip.departureDate)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatShortDay(trip.departureDate)}
                  </p>
                </div>

                <TripStatusBadge status={trip.status} />

                <div className="text-right">
                  <p className="text-xs text-slate-500">Scheduled</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {formatFlightTime(trip.arrivalDate)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatShortDay(trip.arrivalDate)}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-right">
                <Link
                  href={`/trips/${trip.id}`}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#0c2d6b] hover:underline"
                >
                  View full itinerary
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
