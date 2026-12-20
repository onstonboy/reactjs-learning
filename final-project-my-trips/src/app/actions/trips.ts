"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { can } from "@/lib/auth/permissions";
import { getSession } from "@/lib/auth/session";
import {
  ApiError,
  bulkDeleteTrips,
  createTrip,
  deleteTrip,
  updateTrip,
  updateTripStatus,
} from "@/lib/data/trips";
import { tripFormSchema, type TripFormValues } from "@/lib/schemas/trip";
import type { TripStatus } from "@/lib/types/trip";

export interface MutationResult {
  ok: boolean;
  message: string;
  tripId?: string;
  fieldErrors?: Record<string, string>;
}

function zodIssuesToFieldErrors(
  issues: { path: PropertyKey[]; message: string }[],
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

export async function createTripAction(
  rawInput: TripFormValues,
): Promise<MutationResult> {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  if (!can(session.role, "trip:create")) {
    return {
      ok: false,
      message: "You do not have permission to create trips.",
    };
  }

  const parsed = tripFormSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please fix the highlighted fields.",
      fieldErrors: zodIssuesToFieldErrors(parsed.error.issues),
    };
  }

  let createdId: string;
  try {
    const created = await createTrip(parsed.data);
    createdId = created.id;
  } catch (err) {
    if (err instanceof ApiError) {
      return {
        ok: false,
        message: err.message,
        fieldErrors: err.fieldErrors,
      };
    }
    console.error("createTripAction unexpected error:", err);
    return {
      ok: false,
      message: "Something went wrong while creating the trip. Please try again.",
    };
  }

  revalidatePath("/trips");
  revalidatePath("/trips/today");
  return {
    ok: true,
    message: `Trip ${parsed.data.bookingRef} created successfully.`,
    tripId: createdId,
  };
}

export async function updateTripAction(
  id: string,
  rawInput: TripFormValues,
): Promise<MutationResult> {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  if (!can(session.role, "trip:update")) {
    return {
      ok: false,
      message: "You do not have permission to edit trips.",
    };
  }

  const parsed = tripFormSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please fix the highlighted fields.",
      fieldErrors: zodIssuesToFieldErrors(parsed.error.issues),
    };
  }

  try {
    await updateTrip(id, parsed.data);
  } catch (err) {
    if (err instanceof ApiError) {
      return {
        ok: false,
        message: err.message,
        fieldErrors: err.fieldErrors,
      };
    }
    console.error("updateTripAction unexpected error:", err);
    return {
      ok: false,
      message: "Something went wrong while updating the trip. Please try again.",
    };
  }

  revalidatePath("/trips");
  revalidatePath("/trips/today");
  revalidatePath(`/trips/${id}`);
  return {
    ok: true,
    message: `Trip ${parsed.data.bookingRef} updated successfully.`,
    tripId: id,
  };
}

export async function deleteTripAction(id: string): Promise<MutationResult> {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  if (!can(session.role, "trip:delete")) {
    return {
      ok: false,
      message: "You do not have permission to delete trips.",
    };
  }

  try {
    await deleteTrip(id);
  } catch (err) {
    if (err instanceof ApiError) {
      return { ok: false, message: err.message };
    }
    console.error("deleteTripAction unexpected error:", err);
    return {
      ok: false,
      message: "Could not delete the trip. Please try again.",
    };
  }

  revalidatePath("/trips");
  revalidatePath("/trips/today");
  return {
    ok: true,
    message: "Trip deleted successfully.",
  };
}

export async function updateTripStatusAction(
  id: string,
  status: TripStatus,
): Promise<MutationResult> {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  if (!can(session.role, "trip:status")) {
    return {
      ok: false,
      message: "You do not have permission to change trip status.",
    };
  }

  try {
    await updateTripStatus(id, status);
  } catch (err) {
    if (err instanceof ApiError) {
      return { ok: false, message: err.message };
    }
    console.error("updateTripStatusAction unexpected error:", err);
    return {
      ok: false,
      message: "Could not update trip status. Please try again.",
    };
  }

  revalidatePath("/trips");
  revalidatePath("/trips/today");
  revalidatePath(`/trips/${id}`);
  return {
    ok: true,
    message: `Status updated to "${status.replace("_", " ")}".`,
  };
}

export async function bulkDeleteTripsAction(
  ids: string[],
): Promise<MutationResult> {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  if (!can(session.role, "trip:delete")) {
    return {
      ok: false,
      message: "You do not have permission to delete trips.",
    };
  }

  if (ids.length === 0) {
    return { ok: false, message: "No trips selected." };
  }

  try {
    const count = await bulkDeleteTrips(ids);
    revalidatePath("/trips");
    revalidatePath("/trips/today");
    return {
      ok: true,
      message: `Deleted ${count} selected trip(s).`,
    };
  } catch (err) {
    console.error("bulkDeleteTripsAction unexpected error:", err);
    return {
      ok: false,
      message: "Could not delete selected trips. Please try again.",
    };
  }
}
