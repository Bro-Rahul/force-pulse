"use client";

import { Toaster } from "react-hot-toast";

/** App-wide toasts: bottom right, 5s, themed with the Stitch tokens. */
export function ToastProvider() {
  return (
    <Toaster
      position="bottom-right"
      gutter={8}
      toastOptions={{
        duration: 5000,
        className: "type-body shadow-card-hover",
        style: {
          background: "var(--surface-container-lowest)",
          color: "var(--on-surface)",
          border: "1px solid var(--outline-variant)",
          borderRadius: "12px",
          padding: "12px 16px",
          maxWidth: "420px",
        },
        error: {
          style: {
            background: "var(--error-container)",
            color: "var(--on-error-container)",
            border: "1px solid var(--error)",
          },
          iconTheme: { primary: "var(--error)", secondary: "var(--on-error)" },
        },
        success: {
          iconTheme: { primary: "var(--success)", secondary: "var(--on-success)" },
        },
      }}
    />
  );
}
