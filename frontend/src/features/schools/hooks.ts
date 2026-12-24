import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { schoolsApi } from "@/api/endpoints";
import type { SchoolCreate, SchoolOut, SchoolUpdate } from "@/api/types";
import { keys } from "@/lib/queryKeys";
import { fetchAllPages, nextPageParam } from "@/lib/fetchAll";
import { useAuth } from "@/auth/context";

function seed(qc: QueryClient, schools: SchoolOut[]) {
  for (const s of schools) {
    if (!qc.getQueryData(keys.school(s.id))) qc.setQueryData(keys.school(s.id), s);
  }
}

export function useSchoolsInfinite(limit = 24) {
  const qc = useQueryClient();
  return useInfiniteQuery({
    queryKey: keys.schoolList(limit),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const page = await schoolsApi.list({ page: pageParam, limit });
      seed(qc, page);
      return page;
    },
    getNextPageParam: nextPageParam(limit),
  });
}

/** Every school, for pickers and type-to-search (the API has no name search for schools). */
export function useAllSchools(enabled = true) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: keys.allSchools,
    enabled,
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const all = await fetchAllPages((page, limit) => schoolsApi.list({ page, limit }));
      seed(qc, all);
      return all;
    },
  });
}

export function useSchool(id: number) {
  return useQuery({ queryKey: keys.school(id), queryFn: () => schoolsApi.get(id), enabled: Number.isFinite(id) });
}

export function useSchoolPlayers(id: number | null | undefined) {
  return useQuery({
    queryKey: keys.schoolPlayers(id ?? -1),
    queryFn: () => schoolsApi.players(id!),
    enabled: id != null,
  });
}

/** A coach manages at most one school: the one whose created_by_user_id is theirs. */
export function useMySchool() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useQuery({
    queryKey: keys.mySchool(user?.id ?? -1),
    enabled: user?.role === "COACH",
    queryFn: async () => {
      let found: SchoolOut | null = null;
      await fetchAllPages((page, limit) => schoolsApi.list({ page, limit }), {
        stop: (items) => {
          found = items.find((s) => s.created_by_user_id === user!.id) ?? null;
          return !!found;
        },
      });
      if (found) seed(qc, [found]);
      return found as SchoolOut | null;
    },
  });
}

function useInvalidateSchools() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: keys.schools });
    qc.invalidateQueries({ queryKey: keys.mySchoolRoot });
  };
}

export function useCreateSchool() {
  const qc = useQueryClient();
  const invalidate = useInvalidateSchools();
  return useMutation({
    mutationFn: (body: SchoolCreate) => schoolsApi.create(body),
    onSuccess: (school) => {
      qc.setQueryData(keys.school(school.id), school);
      invalidate();
    },
  });
}

export function useUpdateSchool(id: number) {
  const qc = useQueryClient();
  const invalidate = useInvalidateSchools();
  return useMutation({
    mutationFn: (body: SchoolUpdate) => schoolsApi.update(id, body),
    onMutate: async (body) => {
      await qc.cancelQueries({ queryKey: keys.school(id) });
      const previous = qc.getQueryData<SchoolOut>(keys.school(id));
      if (previous) qc.setQueryData(keys.school(id), { ...previous, ...body });
      return { previous };
    },
    onError: (_e, _b, ctx) => {
      if (ctx?.previous) qc.setQueryData(keys.school(id), ctx.previous);
    },
    onSuccess: (school) => qc.setQueryData(keys.school(id), school),
    onSettled: () => {
      invalidate();
      qc.invalidateQueries({ queryKey: keys.teams });
      qc.invalidateQueries({ queryKey: keys.players });
    },
  });
}

export function useDeleteSchool() {
  const qc = useQueryClient();
  const invalidate = useInvalidateSchools();
  return useMutation({
    mutationFn: (id: number) => schoolsApi.remove(id),
    onSuccess: (_d, id) => {
      qc.removeQueries({ queryKey: keys.school(id) });
      invalidate();
      qc.invalidateQueries({ queryKey: keys.teams });
      qc.invalidateQueries({ queryKey: keys.players });
    },
  });
}
