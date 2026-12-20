"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { createTripAction, updateTripAction } from "@/app/actions/trips";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  AIRCRAFT_TYPES,
  CABIN_CLASSES,
  COVER_IMAGES,
  TRIP_STATUSES,
  tripFormSchema,
  type TripFormInput,
  type TripFormValues,
} from "@/lib/schemas/trip";
import type { Trip } from "@/lib/types/trip";

interface TripFormProps {
  mode: "create" | "edit";
  initialTrip?: Trip;
}

const CABIN_LABELS: Record<(typeof CABIN_CLASSES)[number], string> = {
  economy: "Economy",
  premium_economy: "Premium Economy",
  business: "Business",
  first: "First Class",
};

/**
 * Client Component for Create / Edit Trip forms.
 * Uses React Hook Form + Zod on the client, and maps server-side Zod / 409 errors
 * back to the exact fields.
 */
export function TripForm({ mode, initialTrip }: TripFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm<TripFormInput, unknown, TripFormValues>({
    resolver: zodResolver(tripFormSchema),
    defaultValues: initialTrip
      ? {
          bookingRef: initialTrip.bookingRef,
          tripTitle: initialTrip.tripTitle,
          origin: initialTrip.origin,
          originCity: initialTrip.originCity,
          destination: initialTrip.destination,
          destinationCity: initialTrip.destinationCity,
          flightNumber: initialTrip.flightNumber,
          aircraft: initialTrip.aircraft,
          cabinClass: initialTrip.cabinClass,
          departureDate: initialTrip.departureDate,
          arrivalDate: initialTrip.arrivalDate,
          passengers: initialTrip.passengers,
          priorityCheckIn: initialTrip.priorityCheckIn,
          status: initialTrip.status,
          noticeMessage: initialTrip.noticeMessage,
          coverImage: initialTrip.coverImage,
        }
      : {
          bookingRef: "",
          tripTitle: "",
          origin: "SIN",
          originCity: "Singapore",
          destination: "",
          destinationCity: "",
          flightNumber: "SQ ",
          aircraft: "Boeing 777-300ER",
          cabinClass: "economy",
          departureDate: "2026-12-28T23:55",
          arrivalDate: "2026-12-29T11:15",
          passengers: 1,
          priorityCheckIn: false,
          status: "upcoming",
          noticeMessage: "",
          coverImage: COVER_IMAGES[0].value,
        },
  });

  const selectedCover = watch("coverImage") || COVER_IMAGES[0].value;

  function onSubmit(values: TripFormValues) {
    setServerError(null);

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createTripAction(values)
          : await updateTripAction(initialTrip!.id, values);

      if (!result.ok) {
        setServerError(result.message);
        if (result.fieldErrors) {
          for (const [field, msg] of Object.entries(result.fieldErrors)) {
            setError(field as keyof TripFormInput, {
              type: "server",
              message: msg,
            });
          }
        }
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.push(result.tripId ? `/trips/${result.tripId}` : "/trips");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {serverError && (
        <div
          role="alert"
          aria-live="assertive"
          className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="bookingRef">Booking Reference *</Label>
          <Input
            id="bookingRef"
            placeholder="e.g. FNCZZY"
            maxLength={6}
            aria-invalid={Boolean(errors.bookingRef)}
            aria-describedby={errors.bookingRef ? "bookingRef-error" : undefined}
            {...register("bookingRef")}
          />
          {errors.bookingRef && (
            <p id="bookingRef-error" className="text-xs text-red-600">
              {errors.bookingRef.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tripTitle">Trip Title *</Label>
          <Input
            id="tripTitle"
            placeholder="e.g. Trip to New York"
            aria-invalid={Boolean(errors.tripTitle)}
            aria-describedby={errors.tripTitle ? "tripTitle-error" : undefined}
            {...register("tripTitle")}
          />
          {errors.tripTitle && (
            <p id="tripTitle-error" className="text-xs text-red-600">
              {errors.tripTitle.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="origin">Origin Airport Code *</Label>
          <Input
            id="origin"
            placeholder="e.g. SIN"
            maxLength={3}
            aria-invalid={Boolean(errors.origin)}
            aria-describedby={errors.origin ? "origin-error" : undefined}
            {...register("origin")}
          />
          {errors.origin && (
            <p id="origin-error" className="text-xs text-red-600">
              {errors.origin.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="originCity">Origin City *</Label>
          <Input
            id="originCity"
            placeholder="e.g. Singapore"
            aria-invalid={Boolean(errors.originCity)}
            aria-describedby={errors.originCity ? "originCity-error" : undefined}
            {...register("originCity")}
          />
          {errors.originCity && (
            <p id="originCity-error" className="text-xs text-red-600">
              {errors.originCity.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="destination">Destination Airport Code *</Label>
          <Input
            id="destination"
            placeholder="e.g. JFK"
            maxLength={3}
            aria-invalid={Boolean(errors.destination)}
            aria-describedby={
              errors.destination ? "destination-error" : undefined
            }
            {...register("destination")}
          />
          {errors.destination && (
            <p id="destination-error" className="text-xs text-red-600">
              {errors.destination.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="destinationCity">Destination City *</Label>
          <Input
            id="destinationCity"
            placeholder="e.g. New York"
            aria-invalid={Boolean(errors.destinationCity)}
            aria-describedby={
              errors.destinationCity ? "destinationCity-error" : undefined
            }
            {...register("destinationCity")}
          />
          {errors.destinationCity && (
            <p id="destinationCity-error" className="text-xs text-red-600">
              {errors.destinationCity.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="flightNumber">Flight Number *</Label>
          <Input
            id="flightNumber"
            placeholder="e.g. SQ 26"
            aria-invalid={Boolean(errors.flightNumber)}
            aria-describedby={
              errors.flightNumber ? "flightNumber-error" : undefined
            }
            {...register("flightNumber")}
          />
          {errors.flightNumber && (
            <p id="flightNumber-error" className="text-xs text-red-600">
              {errors.flightNumber.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="aircraft">Aircraft *</Label>
          <Select
            id="aircraft"
            aria-invalid={Boolean(errors.aircraft)}
            aria-describedby={errors.aircraft ? "aircraft-error" : undefined}
            {...register("aircraft")}
          >
            {AIRCRAFT_TYPES.map((plane) => (
              <option key={plane} value={plane}>
                {plane}
              </option>
            ))}
          </Select>
          {errors.aircraft && (
            <p id="aircraft-error" className="text-xs text-red-600">
              {errors.aircraft.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="departureDate">Departure Date & Time *</Label>
          <Input
            id="departureDate"
            type="datetime-local"
            aria-invalid={Boolean(errors.departureDate)}
            aria-describedby={
              errors.departureDate ? "departureDate-error" : undefined
            }
            {...register("departureDate")}
          />
          {errors.departureDate && (
            <p id="departureDate-error" className="text-xs text-red-600">
              {errors.departureDate.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="arrivalDate">Arrival Date & Time *</Label>
          <Input
            id="arrivalDate"
            type="datetime-local"
            aria-invalid={Boolean(errors.arrivalDate)}
            aria-describedby={
              errors.arrivalDate ? "arrivalDate-error" : undefined
            }
            {...register("arrivalDate")}
          />
          {errors.arrivalDate && (
            <p id="arrivalDate-error" className="text-xs text-red-600">
              {errors.arrivalDate.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="passengers">Passengers (1–9) *</Label>
          <Input
            id="passengers"
            type="number"
            min={1}
            max={9}
            aria-invalid={Boolean(errors.passengers)}
            aria-describedby={errors.passengers ? "passengers-error" : undefined}
            {...register("passengers")}
          />
          {errors.passengers && (
            <p id="passengers-error" className="text-xs text-red-600">
              {errors.passengers.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="status">Trip Status *</Label>
          <Select
            id="status"
            aria-invalid={Boolean(errors.status)}
            aria-describedby={errors.status ? "status-error" : undefined}
            {...register("status")}
          >
            {TRIP_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st.replace("_", " ").toUpperCase()}
              </option>
            ))}
          </Select>
          {errors.status && (
            <p id="status-error" className="text-xs text-red-600">
              {errors.status.message}
            </p>
          )}
        </div>
      </div>

      {/* Radio group for Cabin Class */}
      <fieldset className="space-y-2 rounded-lg border border-slate-200 p-4">
        <legend className="px-1 text-sm font-medium text-slate-700">
          Cabin Class *
        </legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CABIN_CLASSES.map((cabin) => (
            <label
              key={cabin}
              className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50"
            >
              <input
                type="radio"
                value={cabin}
                {...register("cabinClass")}
                className="h-4 w-4 text-[#0c2d6b] focus:ring-[#0c2d6b]"
              />
              <span>{CABIN_LABELS[cabin]}</span>
            </label>
          ))}
        </div>
        {errors.cabinClass && (
          <p className="text-xs text-red-600">{errors.cabinClass.message}</p>
        )}
      </fieldset>

      {/* Cover Image Selector + next/image preview */}
      <div className="grid gap-4 md:grid-cols-2 md:items-center">
        <div className="space-y-1.5">
          <Label htmlFor="coverImage">Card Cover Theme</Label>
          <Select id="coverImage" {...register("coverImage")}>
            {COVER_IMAGES.map((img) => (
              <option key={img.value} value={img.value}>
                {img.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="relative h-28 w-full overflow-hidden rounded-lg border border-slate-200">
          <Image
            src={selectedCover}
            alt="Selected trip cover preview"
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover"
          />
        </div>
      </div>

      {/* Checkbox + Optional Notice */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <input
            id="priorityCheckIn"
            type="checkbox"
            {...register("priorityCheckIn")}
            className="h-4 w-4 rounded border-slate-300 text-[#0c2d6b] focus:ring-[#0c2d6b]"
          />
          <Label htmlFor="priorityCheckIn" className="font-normal">
            Priority Check-In & Boarding enabled
          </Label>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="noticeMessage">Travel Notice / Alert (Optional)</Label>
          <textarea
            id="noticeMessage"
            rows={3}
            placeholder="e.g. Present credit/debit card at ticketing office before departure."
            aria-invalid={Boolean(errors.noticeMessage)}
            aria-describedby={
              errors.noticeMessage ? "noticeMessage-error" : undefined
            }
            {...register("noticeMessage")}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0c2d6b]"
          />
          {errors.noticeMessage && (
            <p id="noticeMessage-error" className="text-xs text-red-600">
              {errors.noticeMessage.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
        <Link href={initialTrip ? `/trips/${initialTrip.id}` : "/trips"}>
          <Button type="button" variant="outline" disabled={isPending}>
            Cancel
          </Button>
        </Link>
        <Button type="submit" disabled={isPending}>
          {isPending
            ? mode === "create"
              ? "Creating Trip..."
              : "Saving Changes..."
            : mode === "create"
              ? "Create Trip"
              : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
