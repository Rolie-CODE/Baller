import type { PlayerFilters, TeamFilters } from "@/api/types";

export const keys = {
  me: ["me"] as const,
  myProfileRoot: ["my-profile"] as const,
  myProfile: (userId: number) => ["my-profile", userId] as const,
  mySchoolRoot: ["my-school"] as const,
  mySchool: (userId: number) => ["my-school", userId] as const,

  players: ["players"] as const,
  playerList: (filters: PlayerFilters, limit: number) => ["players", "list", filters, limit] as const,
  player: (id: number) => ["players", "detail", id] as const,
  playerTeams: (id: number) => ["players", "teams", id] as const,

  schools: ["schools"] as const,
  schoolList: (limit: number) => ["schools", "list", limit] as const,
  allSchools: ["schools", "all"] as const,
  school: (id: number) => ["schools", "detail", id] as const,
  schoolPlayers: (id: number) => ["schools", "players", id] as const,

  teams: ["teams"] as const,
  teamList: (filters: TeamFilters, limit: number) => ["teams", "list", filters, limit] as const,
  team: (id: number) => ["teams", "detail", id] as const,
  roster: (id: number) => ["teams", "roster", id] as const,
};
