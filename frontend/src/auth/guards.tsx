import { useState, type ReactNode } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import type { Role } from "@/api/types";
import { useAuth } from "./context";
import { PageSkeleton } from "@/components/ui/skeleton";

/** Signed-in users only; others go to /login and come back afterwards. */
export function RequireAuth({ children, roles }: { children: ReactNode; roles?: Role[] }) {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === "loading") return <PageSkeleton />;
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace state={{ forbidden: true }} />;
  }
  return <>{children}</>;
}

/**
 * Pages such as login and sign-up that make no sense once signed in.
 * Someone who arrives already signed in (or whose saved session loads) is sent on.
 * Someone who signs in on this page is left alone: the page decides where they go next
 * (onboarding after sign-up, the ?next= page after login).
 */
export function GuestOnly({ children }: { children: ReactNode }) {
  const { user, status } = useAuth();
  const [params] = useSearchParams();
  const [prevStatus, setPrevStatus] = useState(status);
  const [redirect, setRedirect] = useState(status === "authenticated");
  if (status !== prevStatus) {
    setPrevStatus(status);
    if (prevStatus === "loading" && status === "authenticated") setRedirect(true);
  }

  if (status === "loading") return <PageSkeleton />;
  if (user && redirect) return <Navigate to={safeNext(params.get("next"))} replace />;
  return <>{children}</>;
}

/** Only allow same-site relative paths as a post-login destination. */
export function safeNext(next: string | null | undefined, fallback = "/dashboard") {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return fallback;
  return next;
}
