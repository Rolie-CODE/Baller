import { request, DEFAULT_PAGE_SIZE } from "./client";
import type {
  PlayerFilters,
  PlayerProfileCreate,
  PlayerProfileOut,
  PlayerProfileUpdate,
  RosterMemberOut,
  SchoolCreate,
  SchoolOut,
  SchoolUpdate,
  TeamCreate,
  TeamFilters,
  TeamMembershipCreate,
  TeamMembershipOut,
  TeamOut,
  TeamUpdate,
  Token,
  UserCreate,
  UserLogin,
  UserOut,
} from "./types";

export interface Page {
  page?: number;
  limit?: number;
}

const paging = ({ page = 1, limit = DEFAULT_PAGE_SIZE }: Page = {}) => ({ page, limit });

export const authApi = {
  register: (body: UserCreate) => request<UserOut>("/auth/register", { method: "POST", body, auth: false }),
  login: (body: UserLogin) => request<Token>("/auth/login", { method: "POST", body, auth: false }),
  me: () => request<UserOut>("/auth/me"),
};

export const schoolsApi = {
  list: (p?: Page) => request<SchoolOut[]>("/schools", { query: paging(p) }),
  get: (id: number) => request<SchoolOut>(`/schools/${id}`),
  players: (id: number) => request<PlayerProfileOut[]>(`/schools/${id}/players`),
  create: (body: SchoolCreate) => request<SchoolOut>("/schools", { method: "POST", body }),
  update: (id: number, body: SchoolUpdate) => request<SchoolOut>(`/schools/${id}`, { method: "PATCH", body }),
  remove: (id: number) => request<void>(`/schools/${id}`, { method: "DELETE" }),
};

export const playersApi = {
  list: (filters: PlayerFilters = {}, p?: Page) =>
    request<PlayerProfileOut[]>("/players", { query: { ...filters, ...paging(p) } }),
  get: (id: number) => request<PlayerProfileOut>(`/players/${id}`),
  create: (body: PlayerProfileCreate) => request<PlayerProfileOut>("/players", { method: "POST", body }),
  update: (id: number, body: PlayerProfileUpdate) =>
    request<PlayerProfileOut>(`/players/${id}`, { method: "PATCH", body }),
  remove: (id: number) => request<void>(`/players/${id}`, { method: "DELETE" }),
};

export const teamsApi = {
  list: (filters: TeamFilters = {}, p?: Page) =>
    request<TeamOut[]>("/teams", { query: { ...filters, ...paging(p) } }),
  get: (id: number) => request<TeamOut>(`/teams/${id}`),
  create: (body: TeamCreate) => request<TeamOut>("/teams", { method: "POST", body }),
  update: (id: number, body: TeamUpdate) => request<TeamOut>(`/teams/${id}`, { method: "PATCH", body }),
  remove: (id: number) => request<void>(`/teams/${id}`, { method: "DELETE" }),
  roster: (id: number) => request<RosterMemberOut[]>(`/teams/${id}/players`),
  addPlayer: (id: number, body: TeamMembershipCreate) =>
    request<TeamMembershipOut>(`/teams/${id}/players`, { method: "POST", body }),
  removePlayer: (id: number, playerId: number) =>
    request<void>(`/teams/${id}/players/${playerId}`, { method: "DELETE" }),
};
