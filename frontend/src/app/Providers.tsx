import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import { ApiError } from "@/api/client";
import { AuthProvider } from "@/auth/AuthProvider";
import { useTheme } from "@/lib/theme";

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        // Don't retry what won't change: missing things, permissions, bad input.
        retry: (count, err) => !(err instanceof ApiError && err.status >= 400 && err.status < 500) && count < 2,
      },
    },
  });
}

function ThemedToaster() {
  const { theme } = useTheme();
  return <Toaster theme={theme} position="top-center" richColors closeButton toastOptions={{ className: "font-sans" }} />;
}

/** Everything except the router, so tests can wrap pages in a MemoryRouter. */
export function Providers({ children, client }: { children: ReactNode; client: QueryClient }) {
  return (
    <QueryClientProvider client={client}>
      {/* "user" respects prefers-reduced-motion for every Framer Motion animation */}
      <MotionConfig reducedMotion="user">
        <AuthProvider>{children}</AuthProvider>
        <ThemedToaster />
      </MotionConfig>
    </QueryClientProvider>
  );
}
