"use client";

import { ReactNode } from "react";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ToastProvider } from "@/components/providers/ToastProvider";
import { AuthInitializer } from "@/components/providers/AuthInitializer";

interface ClientProvidersProps {
  children: ReactNode;
}

export function ClientProviders({ children }: ClientProvidersProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <AuthInitializer>
        <ToastProvider>{children}</ToastProvider>
      </AuthInitializer>
    </ThemeProvider>
  );
}
