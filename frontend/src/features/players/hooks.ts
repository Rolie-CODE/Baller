import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { playersApi, teamsApi } from "@/api/endpoints";
import type {
  PlayerFilters,
  PlayerProfileCreate,
  PlayerProfileOut,
  PlayerProfileUpdate,
  RosterMemberOut,
  SchoolOut,
  TeamOut,
} from "@/api/types";
import { keys } from "@/lib/queryKeys";
import { fetchAllPages, nextPageParam } from "@/lib/fetchAll";
import { useAuth } from "@/auth/context";
import { canCreatePlayerProfile } from "@/auth/permissions";

export function seedPlayers(qc: QueryClient, players: PlayerProfileOut[]) {
  for (const p of players) {
    if (!qc.getQueryData(keys.player(p.id))) qc.setQueryData(keys.player(p.id), p);
  }
}

export function usePlayersInfinite(filters: PlayerFilters, limit = 24) {
  const qc = useQueryClient();
  return useInfiniteQuery({
    queryKey: keys.playerList(filters, limit),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = await playersApi.list(filters, { page: pageParam, limit });
      seedPlayers(qc, page);
      return page;
    },
    getNextPageParam: nextPageParam(limit),
  });
}

/** A single page of players, for previews and suggestions. */
export function usePlayersPreview(filters: PlayerFilters, limit = 8, enabled = true) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: [...keys.playerList(filters, limit), "preview"],
    enabled,
    queryFn: async () => {
      const page = await playersApi.list(filters, { page: 1, limit });
      seedPlayers(qc, page);
      return page;
    },
  });
}

export function usePlayer(id: number) {
  return useQuery({ queryKey: keys.player(id), queryFn: () => playersApi.get(id), enabled: Number.isFinite(id) });
}

export function prefetchPlayer(qc: QueryClient, id: number) {
  return qc.prefetchQuery({ queryKey: keys.player(id), queryFn: () => playersApi.get(id), staleTime: 60_000 });
}

const MY_PROFILE_ID_KEY = "baller.myProfileId";

/**
 * There is no "my profile" endpoint, so find the profile whose user_id matches /auth/me.
 * We remember the id we found so later visits need one request instead of a scan.
 */
async function findMyProfile(userId: number): Promise<PlayerProfileOut | null> {
  const cached = localStorage.getItem(MY_PROFILE_ID_KEY);
  if (cached) {
    const [uid, pid] = cached.split(":").map(Number);
    if (uid === userId && Number.isFinite(pid)) {
      try {
        const p = await playersApi.get(pid);
        if (p.user_id === userId) return p;
      } catch {
        // fall through to a scan
      }
    }
  }
  let found: PlayerProfileOut | null = null;
  await fetchAllPages((page, limit) => playersApi.list({}, { page, limit }), {
    maxPages: 50,
    stop: (items) => {
      found = items.find((p) => p.user_id === userId) ?? null;
      return !!found;
    },
  });
  if (found) rememberMyProfile(userId, (found as PlayerProfileOut).id);
  else localStorage.removeItem(MY_PROFILE_ID_KEY);
  return found;
}

function rememberMyProfile(userId: number, playerId: number) {
  try {
    localStorage.setItem(MY_PROFILE_ID_KEY, `${userId}:${playerId}`);
  } catch {
    // ignore
  }
}

export function useMyProfile() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useQuery({
    queryKey: keys.myProfile(user?.id ?? -1),
    enabled: !!user && canCreatePlayerProfile(user),
    staleTime: 60_000,
    queryFn: async () => {
      const p = await findMyProfile(user!.id);
      if (p) qc.setQueryData(keys.player(p.id), p);
      return p;
    },
  });
}

function invalidatePlayers(qc: QueryClient) {
  qc.invalidateQueries({ queryKey: keys.players });
  qc.invalidateQueries({ queryKey: keys.myProfileRoot });
  qc.invalidateQueries({ queryKey: ["schools", "players"] });
}

export function useCreatePlayer() {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: (body: PlayerProfileCreate) => playersApi.create(body),
    onSuccess: (p) => {
      qc.setQueryData(keys.player(p.id), p);
      if (user && p.user_id === user.id) {
        qc.setQueryData(keys.myProfile(user.id), p);
        rememberMyProfile(user.id, p.id);
      }
      invalidatePlayers(qc);
    },
  });
}

export function useUpdatePlayer(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: PlayerProfileUpdate) => playersApi.update(id, body),
    // Optimistic: show the change immediately, roll back if the server says no.
    onMutate: async (body) => {
      await qc.cancelQueries({ queryKey: keys.player(id) });
      const previous = qc.getQueryData<PlayerProfileOut>(keys.player(id));
      if (previous) {
        let school = previous.school;
        if ("school_id" in body) {
          const all = qc.getQueryData<SchoolOut[]>(keys.allSchools);
          school = body.school_id == null ? null : (all?.find((s) => s.id === body.school_id) ?? previous.school);
        }
        qc.setQueryData<PlayerProfileOut>(keys.player(id), { ...previous, ...(body as Partial<PlayerProfileOut>), school });
      }
      return { previous };
    },
    onError: (_e, _b, ctx) => {
      if (ctx?.previous) qc.setQueryData(keys.player(id), ctx.previous);
    },
    onSuccess: (p) => qc.setQueryData(keys.player(id), p),
    onSettled: () => invalidatePlayers(qc),
  });
}

export function useDeletePlayer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => playersApi.remove(id),
    onSuccess: (_d, id) => {
      qc.removeQueries({ queryKey: keys.player(id) });
      invalidatePlayers(qc);
      qc.invalidateQueries({ queryKey: keys.teams });
    },
  });
}

export interface PlayerTeam {
  team: TeamOut;
  membership: RosterMemberOut;
}

/**
 * There is no "teams for a player" endpoint. Teams belong to schools, so we look at the
 * active rosters of the teams at the player's school and keep the ones they are on.
 */
export function usePlayerTeams(player: PlayerProfileOut | undefined) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: [...keys.playerTeams(player?.id ?? -1), player?.school_id ?? null],
    enabled: !!player,
    queryFn: async (): Promise<PlayerTeam[]> => {
      if (!player?.school_id) return [];
      const teams = await fetchAllPages((page, limit) => teamsApi.list({ school_id: player.school_id! }, { page, limit }), { maxPages: 5 });
      const rosters = await Promise.all(teams.map((t) => teamsApi.roster(t.id)));
      const result: PlayerTeam[] = [];
      teams.forEach((team, i) => {
        qc.setQueryData(keys.roster(team.id), rosters[i]);
        const membership = rosters[i].find((m) => m.player_id === player.id);
        if (membership) result.push({ team, membership });
      });
      return result;
    },
  });
}
