import "server-only";

import crypto from "node:crypto";
import { cookies } from "next/headers";
import { serverEnv } from "@/lib/env";
import type { Role } from "./permissions";

export const SESSION_COOKIE_NAME = "skybooker_session";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  membershipNumber: string;
  role: Role;
  exp: number;
}

/**
 * Demo users for learning & testing roles.
 * In a real app, passwords would be hashed in a database.
 */
export const DEMO_USERS = [
  {
    id: "user-admin",
    name: "Nguyen Tuan Vu",
    email: "admin@skybooker.dev",
    membershipNumber: "KF88990011",
    password: "password123",
    role: "admin" as Role,
  },
  {
    id: "user-viewer",
    name: "KrisFlyer Guest",
    email: "viewer@skybooker.dev",
    membershipNumber: "KF11223344",
    password: "password123",
    role: "viewer" as Role,
  },
] as const;

function signPayload(base64Payload: string): string {
  return crypto
    .createHmac("sha256", serverEnv.SESSION_SECRET)
    .update(base64Payload)
    .digest("base64url");
}

export function createSessionToken(user: Omit<SessionUser, "exp">): string {
  const payload: SessionUser = {
    ...user,
    // 7-day session expiration
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  const expected = signPayload(encoded);

  // Constant-time comparison prevents timing attacks
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf-8")) as SessionUser;
    if (!parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function setSessionCookie(user: Omit<SessionUser, "exp">): Promise<void> {
  const cookieStore = await cookies();
  const token = createSessionToken(user);
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export function authenticateDemoUser(identifier: string, password: string) {
  const normalized = identifier.trim().toLowerCase();
  const found = DEMO_USERS.find(
    (u) =>
      (u.email.toLowerCase() === normalized ||
        u.membershipNumber.toLowerCase() === normalized) &&
      u.password === password,
  );
  if (!found) return null;
  return {
    id: found.id,
    name: found.name,
    email: found.email,
    membershipNumber: found.membershipNumber,
    role: found.role,
  };
}
