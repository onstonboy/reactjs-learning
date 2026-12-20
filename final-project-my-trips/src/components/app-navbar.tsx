"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarClock, LogOut, Luggage, Plus, UserCheck } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { can, type Role } from "@/lib/auth/permissions";
import { cn } from "@/lib/utils";

interface AppNavbarProps {
  userName: string;
  role: Role;
}

/**
 * Client Component because it reads the active URL with usePathname()
 * to highlight the current navigation tab.
 */
export function AppNavbar({ userName, role }: AppNavbarProps) {
  const pathname = usePathname();
  const canCreate = can(role, "trip:create");

  const navItems = [
    { href: "/trips", label: "Trip List", icon: Luggage, exact: true },
    { href: "/trips/today", label: "Today", icon: CalendarClock, exact: true },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/trips"
            className="font-serif text-2xl font-bold tracking-tight text-[#0c2d6b]"
          >
            My Trips
          </Link>

          <nav aria-label="Main navigation" className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-semibold transition-colors",
                    isActive
                      ? "border-[#0c2d6b] text-[#0c2d6b]"
                      : "border-transparent text-slate-600 hover:text-slate-900",
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}

            {canCreate && (
              <Link
                href="/trips/new"
                aria-current={pathname === "/trips/new" ? "page" : undefined}
                className={cn(
                  "ml-1 inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-semibold transition-colors",
                  pathname === "/trips/new"
                    ? "border-[#0c2d6b] text-[#0c2d6b]"
                    : "border-transparent text-slate-600 hover:text-slate-900",
                )}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                New Trip
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs sm:flex">
            <UserCheck className="h-3.5 w-3.5 text-[#0c2d6b]" aria-hidden="true" />
            <span className="font-medium text-slate-800">{userName}</span>
            <span className="rounded bg-[#0c2d6b] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
              {role}
            </span>
          </div>

          <form action={logoutAction}>
            <Button type="submit" variant="outline" size="sm">
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Log out</span>
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
