"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Eye, EyeOff, Info } from "lucide-react";
import { loginAction, type LoginActionState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const INITIAL_STATE: LoginActionState = { ok: true };

/**
 * Client Component for interactive login form state (useActionState),
 * password visibility toggle, and demo quick-fill buttons.
 */
export function LoginForm({ nextPath }: { nextPath: string }) {
  const [state, formAction, isPending] = useActionState(loginAction, INITIAL_STATE);
  const [showPassword, setShowPassword] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  function fillDemo(email: string) {
    setIdentifier(email);
    setPassword("password123");
  }

  return (
    <div className="w-full max-w-md space-y-5">
      {/* Amber notice banner inspired by the KrisFlyer login screenshot */}
      <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-[#fdf6e7] p-4 text-sm text-slate-700">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
        <p>
          Demo accounts are ready below. Sign in as <strong>Admin</strong> to
          create, edit, or delete trips, or <strong>Viewer</strong> for read-only
          access.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="font-serif text-3xl font-bold text-[#0c2d6b]">Log In</h1>
        <p className="mt-1 text-sm text-slate-500">
          Access your SkyBooker My Trips portal
        </p>

        {state.message && !state.ok && (
          <div
            role="alert"
            aria-live="assertive"
            className="mt-4 flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{state.message}</span>
          </div>
        )}

        <form action={formAction} className="mt-6 space-y-5" noValidate>
          <input type="hidden" name="next" value={nextPath} />

          <div className="space-y-1.5">
            <Label htmlFor="identifier">
              Membership Number / Email Address
            </Label>
            <Input
              id="identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              placeholder="e.g. admin@skybooker.dev or KF88990011"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              aria-invalid={Boolean(state.fieldErrors?.identifier)}
              aria-describedby={
                state.fieldErrors?.identifier ? "identifier-error" : undefined
              }
              required
            />
            {state.fieldErrors?.identifier && (
              <p id="identifier-error" className="text-xs text-red-600">
                {state.fieldErrors.identifier}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(state.fieldErrors?.password)}
                aria-describedby={
                  state.fieldErrors?.password ? "password-error" : undefined
                }
                className="pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {state.fieldErrors?.password && (
              <p id="password-error" className="text-xs text-red-600">
                {state.fieldErrors.password}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              id="remember-device"
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-[#0c2d6b] focus:ring-[#0c2d6b]"
            />
            <Label htmlFor="remember-device" className="font-normal text-slate-600">
              Enable quick sign-in on this browser
            </Label>
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={isPending}>
            {isPending ? "SIGNING IN..." : "LOG IN"}
          </Button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">
            Quick Demo Credentials
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fillDemo("admin@skybooker.dev")}
            >
              Fill Admin
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fillDemo("viewer@skybooker.dev")}
            >
              Fill Viewer
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
