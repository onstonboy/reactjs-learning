export type TripStatus = "upcoming" | "checked_in" | "completed" | "cancelled";

export type CabinClass = "economy" | "premium_economy" | "business" | "first";

export type AircraftType =
  | "Boeing 777-300ER"
  | "Airbus A350-900"
  | "Boeing 787-10"
  | "Airbus A380-800";

export interface Trip {
  id: string;
  bookingRef: string;
  tripTitle: string;
  origin: string;
  originCity: string;
  destination: string;
  destinationCity: string;
  flightNumber: string;
  aircraft: AircraftType;
  cabinClass: CabinClass;
  departureDate: string;
  arrivalDate: string;
  passengers: number;
  priorityCheckIn: boolean;
  status: TripStatus;
  noticeMessage: string;
  coverImage: string;
  updatedAt: string;
}

export interface TripSummary {
  total: number;
  upcoming: number;
  checked_in: number;
  completed: number;
  cancelled: number;
}

export interface PaginatedTripsResult {
  items: Trip[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
