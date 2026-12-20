import { describe, expect, it } from "vitest";
import { tripFormSchema } from "../trip";

const validTrip = {
  bookingRef: "FNCZZY",
  tripTitle: "Trip to New York",
  origin: "SIN",
  originCity: "Singapore",
  destination: "JFK",
  destinationCity: "New York",
  flightNumber: "SQ 26",
  aircraft: "Boeing 777-300ER" as const,
  cabinClass: "business" as const,
  departureDate: "2026-12-20T23:55",
  arrivalDate: "2026-12-21T11:15",
  passengers: 2,
  priorityCheckIn: true,
  status: "upcoming" as const,
  noticeMessage: "Verify card at check-in",
  coverImage: "/images/trip-night-bokeh.svg",
};

describe("tripFormSchema", () => {
  it("accepts a valid trip", () => {
    const res = tripFormSchema.safeParse(validTrip);
    expect(res.success).toBe(true);
  });

  it("rejects invalid bookingRef format", () => {
    const res = tripFormSchema.safeParse({ ...validTrip, bookingRef: "AB" });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.flatten().fieldErrors.bookingRef).toBeDefined();
    }
  });

  it("enforces business rule: destination must differ from origin", () => {
    const res = tripFormSchema.safeParse({
      ...validTrip,
      origin: "SIN",
      destination: "SIN",
    });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.flatten().fieldErrors.destination?.[0]).toContain(
        "different from origin",
      );
    }
  });

  it("enforces business rule: arrivalDate must be after departureDate", () => {
    const res = tripFormSchema.safeParse({
      ...validTrip,
      departureDate: "2026-12-21T12:00",
      arrivalDate: "2026-12-20T12:00",
    });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.flatten().fieldErrors.arrivalDate?.[0]).toContain(
        "after departure",
      );
    }
  });

  it("enforces business rule: first class limited to 4 passengers", () => {
    const res = tripFormSchema.safeParse({
      ...validTrip,
      cabinClass: "first",
      passengers: 5,
    });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.flatten().fieldErrors.passengers?.[0]).toContain(
        "First Class",
      );
    }
  });
});
