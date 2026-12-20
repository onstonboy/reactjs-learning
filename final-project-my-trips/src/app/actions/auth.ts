"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import {
  authenticateDemoUser,
  clearSessionCookie,
  setSessionCookie,
} from "@/lib/auth/session";
import { getSafeRedirectPath } from "@/lib/auth/safe-redirect";

const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, "Enter your KrisFlyer number or email address"),
  password: z.string().min(1, "Enter your password"),
  next: z.string().optional(),
});

export interface LoginActionState {
  ok: boolean;
  message?: string;
  fieldErrors?: Partial<Record<"identifier" | "password", string>>;
}

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const parsed = loginSchema.safeParse({
    identifier: formData.get("identifier"),
    password: formData.get("password"),
    next: formData.get("next"),
  });

  if (!parsed.success) {
    const fieldErrors: LoginActionState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as "identifier" | "password";
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      ok: false,
      message: "Please check your login details.",
      fieldErrors,
    };
  }

  const user = authenticateDemoUser(parsed.data.identifier, parsed.data.password);
  if (!user) {
    return {
      ok: false,
      message: "Invalid membership number / email or password.",
    };
  }

  await setSessionCookie(user);

  const destination = getSafeRedirectPath(parsed.data.next, "/trips");
  redirect(destination);
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}
