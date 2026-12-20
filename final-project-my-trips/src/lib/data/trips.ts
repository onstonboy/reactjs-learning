import "server-only";

import { serverEnv } from "@/lib/env";
import type { TripSearchParams } from "@/lib/schemas/search-params";
import type { TripFormValues } from "@/lib/schemas/trip";
import type {
  PaginatedTripsResult,
  Trip,
  TripStatus,
  TripSummary,
} from "@/lib/types/trip";

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/**
 * Typed server-only fetch helper that attaches the backend bearer token
 * and maps HTTP error responses (404, 403, 409, 422, 500) to ApiError.
 */
async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${serverEnv.TRIPS_API_BASE_URL}${path}`, {
      ...init,
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${serverEnv.TRIPS_API_TOKEN}`,
        ...init?.headers,
      },
    });
  } catch (err) {
    console.error(`Backend network error on ${path}:`, err);
    throw new ApiError(
      "Could not connect to the Trips backend API. Make sure `npm run dev` or `npm run dev:api` is running.",
      500,
    );
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as {
      message?: string;
      fieldErrors?: Record<string, string>;
    };
    throw new ApiError(
      body.message || `Backend request failed with status ${response.status}`,
      response.status,
      body.fieldErrors,
    );
  }

  return (await response.json()) as T;
}

export async function getTrips(
  params: TripSearchParams,
): Promise<PaginatedTripsResult> {
  const sp = new URLSearchParams({
    q: params.q,
    status: params.status,
    sort: params.sort,
    order: params.order,
    page: String(params.page),
    pageSize: String(params.pageSize),
  });
  return apiFetch<PaginatedTripsResult>(`/trips?${sp.toString()}`);
}

export async function getAllFilteredTrips(
  params: TripSearchParams,
): Promise<Trip[]> {
  const sp = new URLSearchParams({
    q: params.q,
    status: params.status,
    sort: params.sort,
    order: params.order,
    all: "true",
  });
  const data = await apiFetch<{ items: Trip[] }>(`/trips?${sp.toString()}`);
  return data.items;
}

export async function getTripSummary(): Promise<TripSummary> {
  return apiFetch<TripSummary>("/trips/summary");
}

export async function getTodayTrips(): Promise<Trip[]> {
  return apiFetch<Trip[]>("/trips/today");
}

export async function getTripById(id: string): Promise<Trip> {
  return apiFetch<Trip>(`/trips/${encodeURIComponent(id)}`);
}

export async function createTrip(input: TripFormValues): Promise<Trip> {
  return apiFetch<Trip>("/trips", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateTrip(
  id: string,
  input: TripFormValues,
): Promise<Trip> {
  return apiFetch<Trip>(`/trips/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function updateTripStatus(
  id: string,
  status: TripStatus,
): Promise<Trip> {
  return apiFetch<Trip>(`/trips/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function deleteTrip(id: string): Promise<void> {
  await apiFetch<{ deleted: boolean }>(`/trips/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function bulkDeleteTrips(ids: string[]): Promise<number> {
  const res = await apiFetch<{ deletedCount: number }>("/trips/bulk-delete", {
    method: "POST",
    body: JSON.stringify({ ids }),
  });
  return res.deletedCount;
}
