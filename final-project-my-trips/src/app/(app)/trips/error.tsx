"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TripsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Trips route error:", error);
  }, [error]);

  return (
    <div
      role="alert"
      className="mx-auto my-12 max-w-md rounded-xl border border-red-200 bg-white p-8 text-center shadow-sm"
    >
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="font-serif text-xl font-bold text-slate-900">
        Unable to load trips
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        Something went wrong while fetching your flight data. Please try again.
      </p>
      <div className="mt-6">
        <Button onClick={reset}>Try again</Button>
      </div>
    </div>
  );
}
