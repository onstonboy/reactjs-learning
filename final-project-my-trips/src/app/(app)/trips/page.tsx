import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft, ChevronRight, Luggage, Plus, SearchX } from "lucide-react";
import { TripFilters } from "@/components/trip-filters";
import { TripTable } from "@/components/trip-table";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { can } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import { getTrips, getTripSummary } from "@/lib/data/trips";
import { parseTripSearchParams } from "@/lib/schemas/search-params";

export const metadata: Metadata = {
  title: "Trip List",
};

export default async function TripsListPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login?next=/trips");
  }

  const rawParams = await searchParams;
  const parsed = parseTripSearchParams(rawParams);

  // Parallel server fetching (R3): no waterfall
  const [result, summary] = await Promise.all([
    getTrips(parsed),
    getTripSummary(),
  ]);

  const canCreate = can(session.role, "trip:create");
  const canEdit = can(session.role, "trip:update");
  const canDelete = can(session.role, "trip:delete");
  const canExport = can(session.role, "trip:export");

  const hasActiveFilters = parsed.q !== "" || parsed.status !== "all";

  function pageHref(targetPage: number) {
    const sp = new URLSearchParams();
    if (parsed.q) sp.set("q", parsed.q);
    if (parsed.status !== "all") sp.set("status", parsed.status);
    if (parsed.sort !== "departureDate") sp.set("sort", parsed.sort);
    if (parsed.order !== "asc") sp.set("order", parsed.order);
    sp.set("page", String(targetPage));
    return `/trips?${sp.toString()}`;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0c2d6b]">
            Trip List
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your bookings, check-in status, and upcoming flights.
          </p>
        </div>

        {canCreate && (
          <Link href="/trips/new">
            <Button>
              <Plus className="h-4 w-4" aria-hidden="true" />
              New Trip
            </Button>
          </Link>
        )}
      </div>

      {/* Summary cards (E14) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs font-medium uppercase text-slate-500">Total Trips</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{summary.total}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase text-slate-500">Upcoming</p>
          <p className="mt-1 text-2xl font-bold text-[#0c2d6b]">{summary.upcoming}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase text-slate-500">Checked In</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">{summary.checked_in}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase text-slate-500">Completed</p>
          <p className="mt-1 text-2xl font-bold text-slate-700">{summary.completed}</p>
        </Card>
      </div>

      <TripFilters key={parsed.q} params={parsed} canExport={canExport} />

      {/* Empty vs No-Results vs Table */}
      {summary.total === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <Luggage className="h-10 w-10 text-slate-400" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">
            No trips yet
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Get started by creating your first flight booking.
          </p>
          {canCreate && (
            <Link href="/trips/new" className="mt-4">
              <Button>Create First Trip</Button>
            </Link>
          )}
        </Card>
      ) : result.items.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <SearchX className="h-10 w-10 text-slate-400" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">
            No matching trips found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Try adjusting your search query or status filter.
          </p>
          {hasActiveFilters && (
            <Link href="/trips" className="mt-4">
              <Button variant="outline">Clear filters</Button>
            </Link>
          )}
        </Card>
      ) : (
        <>
          <TripTable
            trips={result.items}
            params={parsed}
            canEdit={canEdit}
            canDelete={canDelete}
          />

          {/* Backend pagination */}
          <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm sm:flex-row">
            <p className="text-slate-600">
              Showing{" "}
              <span className="font-semibold text-slate-900">
                {(result.page - 1) * result.pageSize + 1}
              </span>
              –
              <span className="font-semibold text-slate-900">
                {Math.min(result.page * result.pageSize, result.total)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-900">{result.total}</span>{" "}
              trips
            </p>

            <div className="flex items-center gap-2">
              {result.page > 1 ? (
                <Link href={pageHref(result.page - 1)}>
                  <Button variant="outline" size="sm">
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Previous
                  </Button>
                </Link>
              ) : (
                <Button variant="outline" size="sm" disabled>
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </Button>
              )}

              <span className="px-2 text-xs font-medium text-slate-600">
                Page {result.page} of {result.totalPages}
              </span>

              {result.page < result.totalPages ? (
                <Link href={pageHref(result.page + 1)}>
                  <Button variant="outline" size="sm">
                    Next
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
              ) : (
                <Button variant="outline" size="sm" disabled>
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
