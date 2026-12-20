import { z } from "zod";

/**
 * Validates server-only environment variables at startup.
 * Notice none of these use NEXT_PUBLIC_, so secrets never leak to the browser.
 */
const envSchema = z.object({
  SESSION_SECRET: z
    .string()
    .min(16, "SESSION_SECRET must be at least 16 characters long")
    .default("skybooker-dev-session-secret-key-2026"),
  TRIPS_API_BASE_URL: z.string().url().default("http://localhost:4000"),
  TRIPS_API_TOKEN: z
    .string()
    .min(8, "TRIPS_API_TOKEN must be at least 8 characters long")
    .default("skybooker-backend-secret-token"),
});

export const serverEnv = envSchema.parse({
  SESSION_SECRET: process.env.SESSION_SECRET,
  TRIPS_API_BASE_URL: process.env.TRIPS_API_BASE_URL,
  TRIPS_API_TOKEN: process.env.TRIPS_API_TOKEN,
});
