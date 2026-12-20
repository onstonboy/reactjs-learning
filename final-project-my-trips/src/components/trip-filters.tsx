"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Download, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { TripSearchParams } from "@/lib/schemas/search-params";

interface TripFiltersProps {
  params: TripSearchParams;
  canExport: boolean;
}

/**
 * Client Component for interactive search, filter, and sort controls.
 * Every change updates URL searchParams (single source of truth) and resets page to 1.
 */
export function TripFilters({ params, canExport }: TripFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [searchValue, setSearchValue] = useState(params.q);

  function updateUrl(updates: Partial<TripSearchParams>) {
    const next = { ...params, ...updates, page: 1 };
    const sp = new URLSearchParams();
    if (next.q) sp.set("q", next.q);
    if (next.status !== "all") sp.set("status", next.status);
    if (next.sort !== "departureDate") sp.set("sort", next.sort);
    if (next.order !== "asc") sp.set("order", next.order);
    sp.set("page", "1");
    router.push(`${pathname}?${sp.toString()}`);
  }

  // Debounce search input so we don't trigger a navigation on every keystroke
  useEffect(() => {
    const trimmed = searchValue.trim();
    if (trimmed === params.q) return;

    const timer = setTimeout(() => {
      updateUrl({ q: trimmed });
    }, 350);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchValue]);

  const exportUrl = `/api/trips/export?q=${encodeURIComponent(params.q)}&status=${params.status}&sort=${params.sort}&order=${params.order}`;
  const hasFilters =
    params.q !== "" ||
    params.status !== "all" ||
    params.sort !== "departureDate" ||
    params.order !== "asc";

  return (
    <search className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              type="search"
              aria-label="Search trips by booking reference, city, airport, or flight"
              placeholder="Search booking ref (FNCZZY), city, or flight..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="w-full sm:w-44">
            <Select
              aria-label="Filter by trip status"
              value={params.status}
              onChange={(e) =>
                updateUrl({
                  status: e.target.value as TripSearchParams["status"],
                })
              }
            >
              <option value="all">All statuses</option>
              <option value="upcoming">Upcoming</option>
              <option value="checked_in">Checked In</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </Select>
          </div>

          <div className="w-full sm:w-48">
            <Select
              aria-label="Sort trips"
              value={`${params.sort}:${params.order}`}
              onChange={(e) => {
                const [sort, order] = e.target.value.split(":") as [
                  TripSearchParams["sort"],
                  TripSearchParams["order"],
                ];
                updateUrl({ sort, order });
              }}
            >
              <option value="departureDate:asc">Departure (Earliest)</option>
              <option value="departureDate:desc">Departure (Latest)</option>
              <option value="bookingRef:asc">Booking Ref (A–Z)</option>
              <option value="bookingRef:desc">Booking Ref (Z–A)</option>
              <option value="origin:asc">Origin (A–Z)</option>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchValue("");
                router.push(pathname);
              }}
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Clear filters
            </Button>
          )}

          {canExport && (
            <a href={exportUrl}>
              <Button type="button" variant="outline" size="sm">
                <Download className="h-4 w-4" aria-hidden="true" />
                Export CSV
              </Button>
            </a>
          )}
        </div>
      </div>
    </search>
  );
}
