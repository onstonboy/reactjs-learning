import { z } from "zod";

export const TRIP_STATUSES = [
  "upcoming",
  "checked_in",
  "completed",
  "cancelled",
] as const;

export const CABIN_CLASSES = [
  "economy",
  "premium_economy",
  "business",
  "first",
] as const;

export const AIRCRAFT_TYPES = [
  "Boeing 777-300ER",
  "Airbus A350-900",
  "Boeing 787-10",
  "Airbus A380-800",
] as const;

export const COVER_IMAGES = [
  { label: "Night Bokeh (City Lights)", value: "/images/trip-night-bokeh.svg" },
  { label: "Navy Skyline", value: "/images/trip-skyline.svg" },
  { label: "Coastal Horizon", value: "/images/trip-coast.svg" },
] as const;

/**
 * Shared Zod schema used on BOTH the client (React Hook Form)
 * and the server (Server Actions).
 *
 * Includes 3+ validation rules + business rules:
 * 1. Booking reference must be 6 uppercase alphanumeric characters.
 * 2. Origin and destination airport codes must be 3 uppercase letters.
 * 3. Business rule: Destination cannot be the same as Origin.
 * 4. Business rule: Arrival date/time must be strictly after Departure date/time.
 * 5. Business rule: First Class cannot be booked with more than 4 passengers.
 */
export const tripFormSchema = z
  .object({
    bookingRef: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9]{6}$/, "Booking reference must be 6 letters/numbers (e.g. FNCZZY)"),
    tripTitle: z
      .string()
      .trim()
      .min(3, "Trip title must be at least 3 characters")
      .max(80, "Trip title must be at most 80 characters"),
    origin: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}$/, "Use a 3-letter airport code (e.g. SIN)"),
    originCity: z
      .string()
      .trim()
      .min(2, "Origin city is required"),
    destination: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}$/, "Use a 3-letter airport code (e.g. JFK)"),
    destinationCity: z
      .string()
      .trim()
      .min(2, "Destination city is required"),
    flightNumber: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{2}\s?\d{1,4}$/, "Flight number must look like SQ 26 or VN 408"),
    aircraft: z.enum(AIRCRAFT_TYPES),
    cabinClass: z.enum(CABIN_CLASSES),
    departureDate: z.string().min(1, "Departure date & time is required"),
    arrivalDate: z.string().min(1, "Arrival date & time is required"),
    passengers: z.coerce
      .number()
      .int("Passengers must be a whole number")
      .min(1, "At least 1 passenger is required")
      .max(9, "Maximum 9 passengers per booking"),
    priorityCheckIn: z.boolean().default(false),
    status: z.enum(TRIP_STATUSES),
    noticeMessage: z
      .string()
      .trim()
      .max(240, "Notice message must be 240 characters or less")
      .default(""),
    coverImage: z.string().min(1, "Please select a cover image"),
  })
  .superRefine((data, ctx) => {
    // Business rule 1: Destination must differ from Origin
    if (data.origin && data.destination && data.origin === data.destination) {
      ctx.addIssue({
        code: "custom",
        path: ["destination"],
        message: "Destination airport must be different from origin airport",
      });
    }

    // Business rule 2: Arrival must be after Departure
    const dep = new Date(data.departureDate);
    const arr = new Date(data.arrivalDate);
    if (!Number.isNaN(dep.getTime()) && !Number.isNaN(arr.getTime()) && arr <= dep) {
      ctx.addIssue({
        code: "custom",
        path: ["arrivalDate"],
        message: "Arrival date & time must be after departure date & time",
      });
    }

    // Business rule 3: First Class passenger cap
    if (data.cabinClass === "first" && data.passengers > 4) {
      ctx.addIssue({
        code: "custom",
        path: ["passengers"],
        message: "First Class bookings are limited to 4 passengers",
      });
    }
  });

export type TripFormInput = z.input<typeof tripFormSchema>;
export type TripFormValues = z.output<typeof tripFormSchema>;
