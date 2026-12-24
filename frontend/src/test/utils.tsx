import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient } from "@tanstack/react-query";
import { vi } from "vitest";
import { Providers } from "@/app/Providers";
import type { PlayerProfileOut, SchoolOut, UserOut } from "@/api/types";

type Method = "GET" | "POST" | "PATCH" | "DELETE";
export interface MockCall {
  method: Method;
  path: string;
  search: URLSearchParams;
  body: unknown;
  headers: Record<string, string>;
}
type Handler = (call: MockCall) => { status?: number; body?: unknown } | undefined;
export type Routes = Partial<Record<`${Method} ${string}`, Handler | { status?: number; body?: unknown }>>;

/**
 * A tiny fake API. Keys are "METHOD /path" where ":id" matches any number.
 * Every call is recorded in `calls` for assertions.
 */
export function mockApi(routes: Routes) {
  const calls: MockCall[] = [];
  const compiled = Object.entries(routes).map(([key, handler]) => {
    const [method, pattern] = key.split(" ");
    const re = new RegExp(`^${pattern.replace(/:\w+/g, "\\d+")}$`);
    return { method, re, handler };
  });

  const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(typeof input === "string" ? input : input.toString());
    const method = (init?.method ?? "GET") as Method;
    const call: MockCall = {
      method,
      path: url.pathname,
      search: url.searchParams,
      body: init?.body ? JSON.parse(init.body as string) : undefined,
      headers: (init?.headers ?? {}) as Record<string, string>,
    };
    calls.push(call);
    const match = compiled.find((r) => r.method === method && r.re.test(url.pathname));
    if (!match) return new Response(JSON.stringify({ detail: `No mock for ${method} ${url.pathname}` }), { status: 500 });
    const result = typeof match.handler === "function" ? (match.handler(call) ?? {}) : match.handler!;
    const status = result.status ?? 200;
    if (status === 204) return new Response(null, { status });
    return new Response(JSON.stringify(result.body ?? null), { status, headers: { "Content-Type": "application/json" } });
  });

  vi.stubGlobal("fetch", fetchMock);
  return { calls, fetchMock };
}

export function renderWithProviders(ui: ReactElement, { route = "/" }: { route?: string } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return {
    client,
    ...render(
      <MemoryRouter initialEntries={[route]}>
        <Providers client={client}>{ui}</Providers>
      </MemoryRouter>,
    ),
  };
}

const now = "2026-01-01T00:00:00Z";

export function makeUser(over: Partial<UserOut> = {}): UserOut {
  return { id: 1, username: "jordan", email: "jordan@example.com", role: "PLAYER", is_active: true, created_at: now, updated_at: now, ...over };
}

export function makeSchool(over: Partial<SchoolOut> = {}): SchoolOut {
  return { id: 1, name: "University of Ghana", location: "Accra", description: null, logo_url: null, created_by_user_id: 2, created_at: now, updated_at: now, ...over };
}

export function makePlayer(over: Partial<PlayerProfileOut> = {}): PlayerProfileOut {
  return {
    id: 10,
    user_id: 1,
    first_name: "Ama",
    last_name: "Mensah",
    date_of_birth: null,
    height: 72,
    weight: 170,
    position: "PG",
    jersey_number: 7,
    school_id: 1,
    school: makeSchool(),
    bio: null,
    profile_image_url: null,
    created_at: now,
    updated_at: now,
    ...over,
  };
}
