"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteTripAction,
  updateTripStatusAction,
} from "@/app/actions/trips";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { Trip, TripStatus } from "@/lib/types/trip";

interface TripDetailActionsProps {
  trip: Trip;
  canEdit: boolean;
  canDelete: boolean;
  canChangeStatus: boolean;
}

/**
 * Client Component for interactive actions on the Trip Detail page:
 * quick status check-in, edit link, and delete confirmation dialog.
 */
export function TripDetailActions({
  trip,
  canEdit,
  canDelete,
  canChangeStatus,
}: TripDetailActionsProps) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleStatusChange(nextStatus: TripStatus) {
    startTransition(async () => {
      const res = await updateTripStatusAction(trip.id, nextStatus);
      if (res.ok) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const res = await deleteTripAction(trip.id);
      if (res.ok) {
        toast.success(res.message);
        setConfirmOpen(false);
        router.push("/trips");
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canChangeStatus && trip.status === "upcoming" && (
        <Button
          type="button"
          variant="secondary"
          disabled={isPending}
          onClick={() => handleStatusChange("checked_in")}
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          Check In Now
        </Button>
      )}

      {canEdit && (
        <Link href={`/trips/${trip.id}/edit`}>
          <Button type="button" variant="outline" disabled={isPending}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit Trip
          </Button>
        </Link>
      )}

      {canDelete && (
        <Button
          type="button"
          variant="destructive"
          disabled={isPending}
          onClick={() => setConfirmOpen(true)}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Delete
        </Button>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title={`Delete trip ${trip.bookingRef}?`}
        description={`Are you sure you want to delete "${trip.tripTitle}" (${trip.origin} → ${trip.destination})? This action cannot be undone.`}
        confirmLabel="Delete Trip"
        pending={isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
