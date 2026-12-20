"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown, Eye, Pencil, Plane, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { bulkDeleteTripsAction, deleteTripAction } from "@/app/actions/trips";
import { TripStatusBadge } from "@/components/trip-status-badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { TripSearchParams } from "@/lib/schemas/search-params";
import type { Trip } from "@/lib/types/trip";
import { formatFlightDate, formatFlightTime } from "@/lib/utils";

interface TripTableProps {
  trips: Trip[];
  params: TripSearchParams;
  canEdit: boolean;
  canDelete: boolean;
}

const columnHelper = createColumnHelper<Trip>();

/**
 * Client Component using TanStack Table (S4) for row selection,
 * URL-tied column sorting, and bulk delete with permission checks.
 */
export function TripTable({
  trips,
  params,
  canEdit,
  canDelete,
}: TripTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});
  const [deleteTarget, setDeleteTarget] = useState<Trip | null>(null);
  const [bulkConfirmOpen, setBulkConfirmOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function toggleSort(field: TripSearchParams["sort"]) {
    const nextOrder =
      params.sort === field && params.order === "asc" ? "desc" : "asc";
    const sp = new URLSearchParams();
    if (params.q) sp.set("q", params.q);
    if (params.status !== "all") sp.set("status", params.status);
    sp.set("sort", field);
    sp.set("order", nextOrder);
    sp.set("page", "1");
    router.push(`${pathname}?${sp.toString()}`);
  }

  const columns = [
    ...(canDelete
      ? [
          columnHelper.display({
            id: "select",
            header: ({ table }) => (
              <input
                type="checkbox"
                aria-label="Select all trips on this page"
                checked={table.getIsAllRowsSelected()}
                onChange={table.getToggleAllRowsSelectedHandler()}
                className="h-4 w-4 rounded border-slate-300 text-[#0c2d6b]"
              />
            ),
            cell: ({ row }) => (
              <input
                type="checkbox"
                aria-label={`Select trip ${row.original.bookingRef}`}
                checked={row.getIsSelected()}
                onChange={row.getToggleSelectedHandler()}
                className="h-4 w-4 rounded border-slate-300 text-[#0c2d6b]"
              />
            ),
          }),
        ]
      : []),
    columnHelper.accessor("bookingRef", {
      header: () => (
        <button
          type="button"
          onClick={() => toggleSort("bookingRef")}
          className="inline-flex items-center gap-1 font-semibold hover:text-[#0c2d6b]"
        >
          Booking Ref
          <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ),
      cell: (info) => {
        const trip = info.row.original;
        return (
          <div className="flex items-center gap-3">
            <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md border border-slate-200">
              <Image
                src={trip.coverImage}
                alt={trip.tripTitle}
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div>
              <Link
                href={`/trips/${trip.id}`}
                className="font-bold tracking-wide text-[#0c2d6b] hover:underline"
              >
                {trip.bookingRef}
              </Link>
              <p className="text-xs text-slate-500">{trip.tripTitle}</p>
            </div>
          </div>
        );
      },
    }),
    columnHelper.accessor("origin", {
      header: () => (
        <button
          type="button"
          onClick={() => toggleSort("origin")}
          className="inline-flex items-center gap-1 font-semibold hover:text-[#0c2d6b]"
        >
          Route & Flight
          <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ),
      cell: (info) => {
        const trip = info.row.original;
        return (
          <div>
            <div className="flex items-center gap-1.5 font-semibold text-slate-900">
              <span>{trip.origin}</span>
              <Plane className="h-3.5 w-3.5 text-[#0c2d6b]" aria-hidden="true" />
              <span>{trip.destination}</span>
            </div>
            <p className="text-xs text-slate-500">
              {trip.originCity} → {trip.destinationCity} · {trip.flightNumber}
            </p>
          </div>
        );
      },
    }),
    columnHelper.accessor("departureDate", {
      header: () => (
        <button
          type="button"
          onClick={() => toggleSort("departureDate")}
          className="inline-flex items-center gap-1 font-semibold hover:text-[#0c2d6b]"
        >
          Departure
          <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ),
      cell: (info) => {
        const val = info.getValue();
        return (
          <div>
            <p className="font-medium text-slate-900">{formatFlightDate(val)}</p>
            <p className="text-xs text-slate-500">{formatFlightTime(val)}</p>
          </div>
        );
      },
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: (info) => <TripStatusBadge status={info.getValue()} />,
    }),
    columnHelper.display({
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => {
        const trip = row.original;
        return (
          <div className="flex items-center justify-end gap-1">
            <Link href={`/trips/${trip.id}`}>
              <Button variant="ghost" size="sm" aria-label={`View ${trip.bookingRef}`}>
                <Eye className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            {canEdit && (
              <Link href={`/trips/${trip.id}/edit`}>
                <Button variant="ghost" size="sm" aria-label={`Edit ${trip.bookingRef}`}>
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            )}
            {canDelete && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={`Delete ${trip.bookingRef}`}
                onClick={() => setDeleteTarget(trip)}
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        );
      },
    }),
  ];

  const table = useReactTable({
    data: trips,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    state: { rowSelection },
    onRowSelectionChange: setRowSelection,
  });

  const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k]);

  function handleSingleDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteTripAction(deleteTarget.id);
      if (res.ok) {
        toast.success(res.message);
        setDeleteTarget(null);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  function handleBulkDelete() {
    startTransition(async () => {
      const res = await bulkDeleteTripsAction(selectedIds);
      if (res.ok) {
        toast.success(res.message);
        setRowSelection({});
        setBulkConfirmOpen(false);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  return (
    <div className="space-y-3">
      {canDelete && selectedIds.length > 0 && (
        <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm">
          <span className="font-medium text-[#0c2d6b]">
            {selectedIds.length} trip(s) selected
          </span>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setBulkConfirmOpen(true)}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Delete Selected
          </Button>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id} className="px-4 py-3 font-semibold">
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-100">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50/80">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3.5">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={
          deleteTarget
            ? `Delete trip ${deleteTarget.bookingRef}?`
            : "Delete trip?"
        }
        description={
          deleteTarget
            ? `Are you sure you want to delete ${deleteTarget.tripTitle} (${deleteTarget.origin} → ${deleteTarget.destination})? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Trip"
        pending={isPending}
        onConfirm={handleSingleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={bulkConfirmOpen}
        title={`Delete ${selectedIds.length} selected trip(s)?`}
        description="This will permanently remove all selected bookings from your trip list."
        confirmLabel="Delete All Selected"
        pending={isPending}
        onConfirm={handleBulkDelete}
        onCancel={() => setBulkConfirmOpen(false)}
      />
    </div>
  );
}
