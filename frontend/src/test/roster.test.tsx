import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RosterManager } from "@/features/teams/RosterManager";
import type { RosterMemberOut, TeamOut } from "@/api/types";
import { makePlayer, makeSchool, mockApi, renderWithProviders } from "./utils";

const school = makeSchool({ id: 1, created_by_user_id: 2 });
const team: TeamOut = { id: 5, name: "Varsity", school_id: 1, description: null, school, created_at: "", updated_at: "" };
const ama = makePlayer({ id: 10, first_name: "Ama", last_name: "Mensah" });
const kofi = makePlayer({ id: 11, user_id: 3, first_name: "Kofi", last_name: "Boateng", jersey_number: 12 });

function member(p: typeof ama, jersey: number | null): RosterMemberOut {
  return { id: p.id * 100, team_id: team.id, player_id: p.id, player: p, jersey_number: jersey, start_date: "2026-01-01", end_date: null, is_active: true };
}

describe("roster add and remove", () => {
  it("adds a player with a jersey number", async () => {
    let roster: RosterMemberOut[] = [member(ama, 7)];
    const { calls } = mockApi({
      "GET /teams/:id/players": () => ({ body: roster }),
      "GET /players": { body: [ama, kofi] },
      "POST /teams/:id/players": ({ body }) => {
        const b = body as { player_id: number; jersey_number: number };
        roster = [...roster, member(kofi, b.jersey_number)];
        return { status: 201, body: { ...member(kofi, b.jersey_number), player: undefined } };
      },
    });
    renderWithProviders(<RosterManager team={team} canManage />);

    // Players already on the roster are not offered again.
    await userEvent.click(await screen.findByRole("button", { name: "Select Kofi Boateng" }));
    expect(screen.queryByRole("button", { name: "Select Ama Mensah" })).not.toBeInTheDocument();

    const jersey = screen.getByLabelText("Jersey number");
    expect(jersey).toHaveValue(12);
    await userEvent.clear(jersey);
    await userEvent.type(jersey, "3");
    await userEvent.click(screen.getByRole("button", { name: "Add to roster" }));

    await waitFor(() => expect(calls.some((c) => c.method === "POST")).toBe(true));
    expect(calls.find((c) => c.method === "POST")!.body).toMatchObject({ player_id: 11, jersey_number: 3, is_active: true });
    expect(await screen.findByLabelText("Jersey number 3")).toBeInTheDocument();
  });

  it("rejects an out-of-range jersey number without calling the API", async () => {
    const { calls } = mockApi({
      "GET /teams/:id/players": { body: [] },
      "GET /players": { body: [kofi] },
    });
    renderWithProviders(<RosterManager team={team} canManage />);
    await userEvent.click(await screen.findByRole("button", { name: "Select Kofi Boateng" }));
    const jersey = screen.getByLabelText("Jersey number");
    await userEvent.clear(jersey);
    await userEvent.type(jersey, "150");
    await userEvent.click(screen.getByRole("button", { name: "Add to roster" }));
    expect(await screen.findByText("Jersey number must be a whole number from 0 to 99")).toBeInTheDocument();
    expect(calls.some((c) => c.method === "POST")).toBe(false);
  });

  it("removes a player after confirmation", async () => {
    let roster: RosterMemberOut[] = [member(ama, 7), member(kofi, 12)];
    const { calls } = mockApi({
      "GET /teams/:id/players": () => ({ body: roster }),
      "GET /players": { body: [] },
      "DELETE /teams/:id/players/:pid": ({ path }) => {
        const pid = Number(path.split("/").pop());
        roster = roster.filter((m) => m.player_id !== pid);
        return { status: 204 };
      },
    });
    renderWithProviders(<RosterManager team={team} canManage />);

    await userEvent.click(await screen.findByRole("button", { name: "Remove Kofi Boateng from roster" }));
    const dialog = await screen.findByRole("dialog", { name: "Remove from roster?" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Remove" }));

    await waitFor(() => expect(screen.queryByRole("button", { name: "Remove Kofi Boateng from roster" })).not.toBeInTheDocument());
    expect(calls.find((c) => c.method === "DELETE")!.path).toBe("/teams/5/players/11");
    expect(await screen.findByRole("button", { name: "Undo" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Ama Mensah from roster" })).toBeInTheDocument();
  });

  it("hides roster controls from people who can't manage the team", async () => {
    mockApi({ "GET /teams/:id/players": { body: [member(ama, 7)] } });
    renderWithProviders(<RosterManager team={team} canManage={false} />);
    expect(await screen.findByRole("heading", { name: /Ama\s*Mensah/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Remove/ })).not.toBeInTheDocument();
    expect(screen.queryByText("Add a player")).not.toBeInTheDocument();
  });
});
