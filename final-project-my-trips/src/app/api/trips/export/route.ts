import { NextResponse, type NextRequest } from "next/server";
import { can } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { getAllFilteredTrips } from "@/lib/data/trips";
import { parseTripSearchParams } from "@/lib/schemas/search-params";

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!can(session.role, "trip:export")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rawParams = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsedParams = parseTripSearchParams(rawParams);
  const trips = await getAllFilteredTrips(parsedParams);

  const headers = [
    "Booking Ref",
    "Title",
    "Flight",
    "Origin",
    "Destination",
    "Departure",
    "Arrival",
    "Cabin",
    "Passengers",
    "Status",
  ];

  const rows = trips.map((t) => [
    t.bookingRef,
    t.tripTitle,
    t.flightNumber,
    `${t.origin} (${t.originCity})`,
    `${t.destination} (${t.destinationCity})`,
    t.departureDate,
    t.arrivalDate,
    t.cabinClass,
    t.passengers,
    t.status,
  ]);

  const csv = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ].join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="my-trips-export.csv"',
    },
  });
}
