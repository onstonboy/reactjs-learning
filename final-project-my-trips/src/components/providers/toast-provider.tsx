"use client";

import { Toaster } from "sonner";

/**
 * Client wrapper for sonner's Toaster so RootLayout stays a Server Component.
 */
export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        duration: 4000,
      }}
    />
  );
}
