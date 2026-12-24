import { describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PlayerForm } from "@/features/players/PlayerEditPage";
import { formToUpdate, playerFormSchema, playerToForm } from "@/features/players/schema";
import { makePlayer, makeSchool, mockApi, renderWithProviders } from "./utils";

describe("player profile form validation", () => {
  it("mirrors the backend rules", () => {
    const base = playerToForm(makePlayer());
    const check = (over: Partial<typeof base>) => playerFormSchema.safeParse({ ...base, ...over }).success;
    expect(check({})).toBe(true);
    expect(check({ first_name: "" })).toBe(false);
    expect(check({ first_name: "x".repeat(51) })).toBe(false);
    expect(check({ position: "XX" })).toBe(false);
    expect(check({ height: "0" })).toBe(false);
    expect(check({ height: "-3" })).toBe(false);
    expect(check({ weight: "0" })).toBe(false);
    expect(check({ jersey_number: "100" })).toBe(false);
    expect(check({ jersey_number: "-1" })).toBe(false);
    expect(check({ jersey_number: "4.5" })).toBe(false);
    expect(check({ jersey_number: "0" })).toBe(true);
    expect(check({ jersey_number: "99" })).toBe(true);
    expect(check({ height: "", weight: "", jersey_number: "" })).toBe(true);
    expect(check({ profile_image_url: "not a url" })).toBe(false);
  });

  it("shows field errors and does not submit invalid values", async () => {
    const { calls } = mockApi({ "GET /schools": { body: [makeSchool()] } });
    const onSaved = vi.fn();
    renderWithProviders(<PlayerForm player={makePlayer()} onSaved={onSaved} />);

    const jersey = screen.getByLabelText(/Jersey number/);
    await userEvent.clear(jersey);
    await userEvent.type(jersey, "120");
    const height = screen.getByLabelText(/Height/);
    await userEvent.clear(height);
    await userEvent.type(height, "0");
    await userEvent.clear(screen.getByLabelText("First name"));
    await userEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(await screen.findByText("Jersey number must be a whole number from 0 to 99")).toBeInTheDocument();
    expect(screen.getByText("Height must be greater than 0 (in inches)")).toBeInTheDocument();
    expect(screen.getByText("Enter a first name")).toBeInTheDocument();
    expect(calls.filter((c) => c.method === "PATCH")).toHaveLength(0);
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("sends only the changed fields, and null for a cleared field", async () => {
    const player = makePlayer({ bio: "Old bio" });
    const { calls } = mockApi({
      "GET /schools": { body: [makeSchool()] },
      "PATCH /players/:id": ({ body }) => ({ body: { ...player, ...(body as object) } }),
    });
    const onSaved = vi.fn();
    renderWithProviders(<PlayerForm player={player} onSaved={onSaved} />);

    const jersey = screen.getByLabelText(/Jersey number/);
    await userEvent.clear(jersey);
    await userEvent.type(jersey, "23");
    await userEvent.clear(screen.getByLabelText(/Bio/));
    await userEvent.click(screen.getByRole("button", { name: "Save profile" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(calls.find((c) => c.method === "PATCH")!.body).toEqual({ jersey_number: 23, bio: null });
  });

  it("maps 422 validation errors from the server onto fields", async () => {
    mockApi({
      "GET /schools": { body: [] },
      "PATCH /players/:id": { status: 422, body: { detail: [{ loc: ["body", "weight"], msg: "Input should be greater than 0" }] } },
    });
    renderWithProviders(<PlayerForm player={makePlayer()} onSaved={vi.fn()} />);
    const weight = screen.getByLabelText(/Weight/);
    await userEvent.clear(weight);
    await userEvent.type(weight, "180");
    await userEvent.click(screen.getByRole("button", { name: "Save profile" }));
    expect(await screen.findByText("Input should be greater than 0")).toBeInTheDocument();
  });

  it("builds update payloads without unchanged fields", () => {
    const p = makePlayer();
    expect(formToUpdate(playerToForm(p), p)).toEqual({});
  });
});
