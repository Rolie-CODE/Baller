import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { GuestOnly, RequireAuth } from "@/auth/guards";
import { PageSkeleton } from "@/components/ui/skeleton";
import { AppLayout } from "./AppLayout";
import LandingPage from "@/features/landing/LandingPage";

// Code-split everything past the landing page so the first load stays small.
const LoginPage = lazy(() => import("@/features/auth/LoginPage"));
const SignupPage = lazy(() => import("@/features/auth/SignupPage"));
const PlayerOnboarding = lazy(() => import("@/features/onboarding/PlayerOnboarding"));
const CoachOnboarding = lazy(() => import("@/features/onboarding/CoachOnboarding"));
const DiscoverPage = lazy(() => import("@/features/players/DiscoverPage"));
const PlayerPage = lazy(() => import("@/features/players/PlayerPage"));
const PlayerEditPage = lazy(() => import("@/features/players/PlayerEditPage"));
const SchoolsPage = lazy(() => import("@/features/schools/SchoolsPage"));
const SchoolPage = lazy(() => import("@/features/schools/SchoolPage"));
const TeamPage = lazy(() => import("@/features/teams/TeamPage"));
const DashboardPage = lazy(() => import("@/features/dashboard/DashboardPage"));
const AdminPage = lazy(() => import("@/features/admin/AdminPage"));
const RankingsPage = lazy(() => import("@/features/misc/RankingsPage"));
const NotFoundPage = lazy(() => import("@/features/misc/NotFoundPage"));

export function AppRoutes() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        <Route
          path="/login"
          element={
            <GuestOnly>
              <LoginPage />
            </GuestOnly>
          }
        />
        <Route
          path="/signup"
          element={
            <GuestOnly>
              <SignupPage />
            </GuestOnly>
          }
        />
        <Route element={<AppLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="players" element={<DiscoverPage />} />
          <Route path="players/:id" element={<PlayerPage />} />
          <Route
            path="players/:id/edit"
            element={
              <RequireAuth>
                <PlayerEditPage />
              </RequireAuth>
            }
          />
          <Route path="schools" element={<SchoolsPage />} />
          <Route path="schools/:id" element={<SchoolPage />} />
          <Route path="teams/:id" element={<TeamPage />} />
          <Route path="rankings" element={<RankingsPage />} />
          <Route
            path="dashboard"
            element={
              <RequireAuth>
                <DashboardPage />
              </RequireAuth>
            }
          />
          <Route
            path="onboarding/player"
            element={
              <RequireAuth roles={["PLAYER", "ADMIN"]}>
                <PlayerOnboarding />
              </RequireAuth>
            }
          />
          <Route
            path="onboarding/coach"
            element={
              <RequireAuth roles={["COACH"]}>
                <CoachOnboarding />
              </RequireAuth>
            }
          />
          <Route
            path="admin"
            element={
              <RequireAuth roles={["ADMIN"]}>
                <AdminPage />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
