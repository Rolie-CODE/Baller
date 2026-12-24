import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { teamsApi } from "@/api/endpoints";
import type { PlayerProfileOut, RosterMemberOut, TeamCreate, TeamFilters, TeamOut, TeamUpdate } from "@/api/types";
import { keys } from "@/lib/queryKeys";
import { fetchAllPages, nextPageParam } from "@/lib/fetchAll";

function seed(qc: QueryClient, teams: TeamOut[]) {
  for (const t of teams) {
    if (!qc.getQueryData(keys.team(t.id))) qc.setQueryData(keys.team(t.id), t);
  }
}

export function useTeamsInfinite(filters: TeamFilters, limit = 24) {
  const qc = useQueryClient();
  return useInfiniteQuery({
    queryKey: keys.teamList(filters, limit),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = await teamsApi.list(filters, { page: pageParam, limit });
      seed(qc, page);
      return page;
    },
    getNextPageParam: nextPageParam(limit),
  });
}

/** All teams at one school (schools have a handful of teams). */
export function useSchoolTeams(schoolId: number | null | undefined) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: keys.teamList({ school_id: schoolId ?? -1 }, 100),
    enabled: schoolId != null,
    queryFn: async () => {
      const teams = await fetchAllPages((page, limit) => teamsApi.list({ school_id: schoolId! }, { page, limit }), { maxPages: 5 });
      seed(qc, teams);
      return teams;
    },
  });
}

export function useTeam(id: number) {
  return useQuery({ queryKey: keys.team(id), queryFn: () => teamsApi.get(id), enabled: Number.isFinite(id) });
}

export function useRoster(id: number) {
  return useQuery({ queryKey: keys.roster(id), queryFn: () => teamsApi.roster(id), enabled: Number.isFinite(id) });
}

export function useCreateTeam() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: TeamCreate) => teamsApi.create(body),
    onSuccess: (team) => {
      qc.setQueryData(keys.team(team.id), team);
      qc.invalidateQueries({ queryKey: keys.teams });
    },
  });
}

export function useUpdateTeam(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: TeamUpdate) => teamsApi.update(id, body),
    onMutate: async (body) => {
      await qc.cancelQueries({ queryKey: keys.team(id) });
      const previous = qc.getQueryData<TeamOut>(keys.team(id));
      if (previous) qc.setQueryData(keys.team(id), { ...previous, ...body });
      return { previous };
    },
    onError: (_e, _b, ctx) => {
      if (ctx?.previous) qc.setQueryData(keys.team(id), ctx.previous);
    },
    onSuccess: (team) => qc.setQueryData(keys.team(id), team),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.teams }),
  });
}

export function useDeleteTeam() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => teamsApi.remove(id),
    onSuccess: (_d, id) => {
      qc.removeQueries({ queryKey: keys.team(id) });
      qc.removeQueries({ queryKey: keys.roster(id) });
      qc.invalidateQueries({ queryKey: keys.teams });
      qc.invalidateQueries({ queryKey: ["players", "teams"] });
    },
  });
}

export interface AddToRosterInput {
  player: PlayerProfileOut;
  jersey_number?: number | null;
  start_date?: string | null;
}

export function useAddToRoster(teamId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ player, jersey_number, start_date }: AddToRosterInput) =>
      teamsApi.addPlayer(teamId, {
        player_id: player.id,
        jersey_number: jersey_number ?? null,
        start_date: start_date ?? new Date().toISOString().slice(0, 10),
        is_active: true,
      }),
    // Optimistic: the card appears straight away with a temporary id.
    onMutate: async ({ player, jersey_number, start_date }) => {
      await qc.cancelQueries({ queryKey: keys.roster(teamId) });
      const previous = qc.getQueryData<RosterMemberOut[]>(keys.roster(teamId));
      const optimistic: RosterMemberOut = {
        id: -Date.now(),
        team_id: teamId,
        player_id: player.id,
        player,
        jersey_number: jersey_number ?? null,
        start_date: start_date ?? new Date().toISOString().slice(0, 10),
        end_date: null,
        is_active: true,
      };
      qc.setQueryData<RosterMemberOut[]>(keys.roster(teamId), [...(previous ?? []), optimistic]);
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      qc.setQueryData(keys.roster(teamId), ctx?.previous);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: keys.roster(teamId) });
      qc.invalidateQueries({ queryKey: ["players", "teams"] });
    },
  });
}

export function useRemoveFromRoster(teamId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (playerId: number) => teamsApi.removePlayer(teamId, playerId),
    onMutate: async (playerId) => {
      await qc.cancelQueries({ queryKey: keys.roster(teamId) });
      const previous = qc.getQueryData<RosterMemberOut[]>(keys.roster(teamId));
      qc.setQueryData<RosterMemberOut[]>(keys.roster(teamId), (previous ?? []).filter((m) => m.player_id !== playerId));
      return { previous };
    },
    onError: (_e, _v, ctx) => {
      qc.setQueryData(keys.roster(teamId), ctx?.previous);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: keys.roster(teamId) });
      qc.invalidateQueries({ queryKey: ["players", "teams"] });
    },
  });
}
