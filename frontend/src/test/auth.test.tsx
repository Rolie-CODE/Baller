import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppRoutes } from "@/app/AppRoutes";
import { makeUser, mockApi, renderWithProviders } from "./utils";

describe("auth flow", () => {
  it("logs in, stores the token and returns the user to where they were going", async () => {
    const { calls } = mockApi({
      "POST /auth/login": { body: { access_token: "tok-123", token_type: "bearer" } },
      "GET /auth/me": { body: makeUser() },
      "GET /players": { body: [] },
    });
    renderWithProviders(<AppRoutes />, { route: "/login?next=%2Frankings" });

    await userEvent.type(await screen.findByLabelText("Username or email"), "jordan");
    await userEvent.type(screen.getByLabelText("Password"), "secret1");
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByRole("heading", { name: "Position rankings" })).toBeInTheDocument();
    expect(localStorage.getItem("baller.token")).toBe("tok-123");
    const login = calls.find((c) => c.path === "/auth/login")!;
    expect(login.body).toEqual({ username_or_email: "jordan", password: "secret1" });
    const me = calls.find((c) => c.path === "/auth/me")!;
    expect(me.headers.Authorization).toBe("Bearer tok-123");
  });

  it("shows a friendly inline error for wrong credentials", async () => {
    mockApi({ "POST /auth/login": { status: 401, body: { detail: "Invalid email/username or password" } } });
    renderWithProviders(<AppRoutes />, { route: "/login" });

    await userEvent.type(await screen.findByLabelText("Username or email"), "jordan");
    await userEvent.type(screen.getByLabelText("Password"), "wrong");
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText(/don't match/i)).toBeInTheDocument();
    expect(localStorage.getItem("baller.token")).toBeNull();
  });

  it("validates sign-up fields before sending anything", async () => {
    const { calls } = mockApi({});
    renderWithProviders(<AppRoutes />, { route: "/signup" });

    await userEvent.type(await screen.findByLabelText("Username"), "ab");
    await userEvent.type(screen.getByLabelText("Email"), "not-an-email");
    await userEvent.type(screen.getByLabelText("Password"), "123");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Username must be at least 3 characters")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid email address")).toBeInTheDocument();
    expect(screen.getByText("Password must be at least 6 characters")).toBeInTheDocument();
    expect(calls.filter((c) => c.path === "/auth/register")).toHaveLength(0);
  });

  it("puts a 409 'email taken' on the email field and signs coaches up with the coach role", async () => {
    const { calls } = mockApi({ "POST /auth/register": { status: 409, body: { detail: "Email is already registered" } } });
    renderWithProviders(<AppRoutes />, { route: "/signup" });

    await userEvent.click(await screen.findByLabelText(/I'm a coach/));
    await userEvent.type(screen.getByLabelText("Username"), "coachk");
    await userEvent.type(screen.getByLabelText("Email"), "coach@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "secret1");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText(/already has an account/i)).toBeInTheDocument();
    expect(calls.find((c) => c.path === "/auth/register")!.body).toMatchObject({ role: "COACH", username: "coachk" });
  });

  it("ends the session on a 401 and sends the user to log in, remembering the page", async () => {
    localStorage.setItem("baller.token", "expired");
    mockApi({ "GET /auth/me": { status: 401, body: { detail: "Could not validate credentials" } } });
    renderWithProviders(<AppRoutes />, { route: "/dashboard" });

    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
    await waitFor(() => expect(localStorage.getItem("baller.token")).toBeNull());
    expect(screen.getByRole("link", { name: "Create an account" })).toHaveAttribute("href", "/signup?next=%2Fdashboard");
  });
});

describe("sign-up flow", () => {
  it("signs up, logs in and sends a new player to onboarding", async () => {
    mockApi({
      "POST /auth/register": { status: 201, body: makeUser({ username: "newbie" }) },
      "POST /auth/login": { body: { access_token: "tok-new", token_type: "bearer" } },
      "GET /auth/me": { body: makeUser({ id: 7, username: "newbie" }) },
      "GET /players": { body: [] },
      "GET /schools": { body: [] },
    });
    renderWithProviders(<AppRoutes />, { route: "/signup" });
    await userEvent.type(await screen.findByLabelText("Username"), "newbie");
    await userEvent.type(screen.getByLabelText("Email"), "newbie@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "secret1");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByRole("heading", { name: "Who are you on the court?" })).toBeInTheDocument();
  });

  it("sends someone already signed in away from the login page", async () => {
    localStorage.setItem("baller.token", "tok");
    mockApi({ "GET /auth/me": { body: makeUser() }, "GET /players": { body: [] } });
    renderWithProviders(<AppRoutes />, { route: "/login?next=%2Frankings" });
    expect(await screen.findByRole("heading", { name: "Position rankings" })).toBeInTheDocument();
  });
});
