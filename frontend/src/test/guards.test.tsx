import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { AuthContext, type AuthContextValue } from "@/auth/context";
import { RequireAuth, safeNext } from "@/auth/guards";
import { canEditPlayer, canManageSchool, canManageTeam } from "@/auth/permissions";
import type { Role } from "@/api/types";
import { makePlayer, makeSchool, makeUser } from "./utils";

function auth(over: Partial<AuthContextValue>): AuthContextValue {
  return { user: null, status: "anonymous", login: async () => makeUser(), register: async () => makeUser(), logout: () => {}, ...over };
}

function Where() {
  const l = useLocation();
  return <p data-testid="where">{l.pathname + l.search}</p>;
}

function renderGuarded(value: AuthContextValue, roles?: Role[]) {
  return render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={["/admin?tab=teams"]}>
        <Routes>
          <Route
            path="/admin"
            element={
              <RequireAuth roles={roles}>
                <p>secret admin page</p>
              </RequireAuth>
            }
          />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe("route guards by role", () => {
  it("sends anonymous visitors to log in with a return path", () => {
    renderGuarded(auth({}), ["ADMIN"]);
    expect(screen.getByTestId("where")).toHaveTextContent("/login?next=%2Fadmin%3Ftab%3Dteams");
  });

  it("shows a skeleton while the session is loading", () => {
    renderGuarded(auth({ status: "loading" }), ["ADMIN"]);
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });

  it.each<Role>(["PLAYER", "COACH"])("redirects a %s away from an admin-only page", (role) => {
    renderGuarded(auth({ user: makeUser({ role }), status: "authenticated" }), ["ADMIN"]);
    expect(screen.queryByText("secret admin page")).not.toBeInTheDocument();
    expect(screen.getByTestId("where")).toHaveTextContent("/dashboard");
  });

  it("lets an admin in", () => {
    renderGuarded(auth({ user: makeUser({ role: "ADMIN" }), status: "authenticated" }), ["ADMIN"]);
    expect(screen.getByText("secret admin page")).toBeInTheDocument();
  });

  it("lets any signed-in user in when no roles are required", () => {
    renderGuarded(auth({ user: makeUser({ role: "PLAYER" }), status: "authenticated" }));
    expect(screen.getByText("secret admin page")).toBeInTheDocument();
  });

  it("only accepts same-site return paths", () => {
    expect(safeNext("/players/3")).toBe("/players/3");
    expect(safeNext("//evil.example")).toBe("/dashboard");
    expect(safeNext("https://evil.example")).toBe("/dashboard");
    expect(safeNext(null)).toBe("/dashboard");
  });
});

describe("permission checks mirror the backend", () => {
  const coach = makeUser({ id: 2, role: "COACH" });
  const otherCoach = makeUser({ id: 9, role: "COACH" });
  const admin = makeUser({ id: 99, role: "ADMIN" });
  const player = makeUser({ id: 1, role: "PLAYER" });
  const school = makeSchool({ created_by_user_id: 2 });

  it("players edit only their own profile; admins edit any", () => {
    expect(canEditPlayer(player, makePlayer({ user_id: 1 }))).toBe(true);
    expect(canEditPlayer(player, makePlayer({ user_id: 5 }))).toBe(false);
    expect(canEditPlayer(admin, makePlayer({ user_id: 5 }))).toBe(true);
    expect(canEditPlayer(null, makePlayer())).toBe(false);
  });

  it("coaches manage only the school they created and its teams", () => {
    expect(canManageSchool(coach, school)).toBe(true);
    expect(canManageSchool(otherCoach, school)).toBe(false);
    expect(canManageSchool(player, makeSchool({ created_by_user_id: 1 }))).toBe(false);
    expect(canManageSchool(admin, school)).toBe(true);
    expect(canManageTeam(coach, { school })).toBe(true);
    expect(canManageTeam(otherCoach, { school })).toBe(false);
    expect(canManageTeam(admin, { school: null })).toBe(true);
  });
});
