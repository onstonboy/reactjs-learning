export type Role = "admin" | "viewer";

export type Permission =
  | "trip:read"
  | "trip:create"
  | "trip:update"
  | "trip:delete"
  | "trip:status"
  | "trip:export";

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: [
    "trip:read",
    "trip:create",
    "trip:update",
    "trip:delete",
    "trip:status",
    "trip:export",
  ],
  viewer: ["trip:read"],
};

/**
 * Central permission check used by both Server Components, Server Actions,
 * Route Handlers, and UI components.
 */
export function can(role: Role | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
