import { Badge } from "@/components/ui/badge";
import type { TripStatus } from "@/lib/types/trip";

const STATUS_STYLE: Record<TripStatus, { label: string; className: string }> = {
  upcoming: {
    label: "Upcoming",
    className: "bg-blue-50 text-[#0c2d6b] border border-blue-200",
  },
  checked_in: {
    label: "Checked In",
    className: "bg-emerald-50 text-emerald-800 border border-emerald-200",
  },
  completed: {
    label: "Completed",
    className: "bg-slate-100 text-slate-700 border border-slate-200",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-red-50 text-red-700 border border-red-200",
  },
};

export function TripStatusBadge({ status }: { status: TripStatus }) {
  const config = STATUS_STYLE[status];
  return <Badge className={config.className}>{config.label}</Badge>;
}
