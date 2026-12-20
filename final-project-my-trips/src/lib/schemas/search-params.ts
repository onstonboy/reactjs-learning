import { z } from "zod";
import { TRIP_STATUSES } from "./trip";

export const SORT_FIELDS = ["departureDate", "bookingRef", "origin"] as const;
export const SORT_ORDERS = ["asc", "desc"] as const;

export const tripSearchParamsSchema = z.object({
  q: z.string().trim().max(60).catch(""),
  status: z.enum(["all", ...TRIP_STATUSES]).catch("all"),
  sort: z.enum(SORT_FIELDS).catch("departureDate"),
  order: z.enum(SORT_ORDERS).catch("asc"),
  page: z.coerce.number().int().min(1).catch(1),
  pageSize: z.coerce.number().int().min(1).max(20).catch(5),
});

export type TripSearchParams = z.infer<typeof tripSearchParamsSchema>;

/**
 * Safely parses URL searchParams into validated defaults so invalid query values
 * (like ?page=-5 or ?status=hack) never crash the page.
 */
export function parseTripSearchParams(
  raw: Record<string, string | string[] | undefined>,
): TripSearchParams {
  const getOne = (key: string) => {
    const val = raw[key];
    return Array.isArray(val) ? val[0] : val;
  };

  return tripSearchParamsSchema.parse({
    q: getOne("q"),
    status: getOne("status"),
    sort: getOne("sort"),
    order: getOne("order"),
    page: getOne("page"),
    pageSize: getOne("pageSize"),
  });
}
