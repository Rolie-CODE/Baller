import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { SearchX } from "lucide-react";
import { POSITIONS, POSITION_NAMES, type PlayerFilters, type Position } from "@/api/types";
import { errorMessage } from "@/api/errors";
import { Page, PageHeader } from "@/components/layout/Page";
import { Button } from "@/components/ui/button";
import { CardGridSkeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { PlayerCard, PlayerGrid, toCardData } from "@/components/domain/PlayerCard";
import { InfiniteLoader } from "@/components/domain/InfiniteLoader";
import { SchoolCombobox } from "@/components/domain/SchoolCombobox";
import { cn } from "@/lib/utils";
import { usePlayersInfinite } from "./hooks";

function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export default function DiscoverPage() {
  // Filter state lives in the URL so searches can be shared: /players?position=PG&school=Ghana
  const [params, setParams] = useSearchParams();
  const positionParam = params.get("position");
  const position = (POSITIONS as readonly string[]).includes(positionParam ?? "") ? (positionParam as Position) : undefined;
  const schoolParam = params.get("school") ?? "";
  const [schoolText, setSchoolText] = useState(schoolParam);
  const debouncedSchool = useDebounced(schoolText.trim());

  // When the URL changes from outside the box (back button, "Clear filters"), show it in the box.
  const [seenParam, setSeenParam] = useState(schoolParam);
  if (schoolParam !== seenParam) {
    setSeenParam(schoolParam);
    if (schoolParam !== debouncedSchool) setSchoolText(schoolParam);
  }

  function update(next: { position?: Position | null; school?: string | null }) {
    const p = new URLSearchParams(params);
    if (next.position !== undefined) {
      if (next.position) p.set("position", next.position);
      else p.delete("position");
    }
    if (next.school !== undefined) {
      if (next.school) p.set("school", next.school);
      else p.delete("school");
    }
    setParams(p, { replace: true });
  }

  useEffect(() => {
    if (debouncedSchool !== schoolParam) update({ school: debouncedSchool || null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSchool]);

  const filters = useMemo<PlayerFilters>(() => ({ position, school_name: schoolParam || undefined }), [position, schoolParam]);
  const q = usePlayersInfinite(filters);
  const players = q.data?.pages.flat() ?? [];
  const hasFilters = !!position || !!schoolParam;

  return (
    <Page>
      <PageHeader eyebrow="Discover" title="Find players">
        Browse by position and school. Every search has its own link, so you can share it.
      </PageHeader>

      <div className="sticky top-14 z-20 -mx-4 mb-6 space-y-3 border-b border-border bg-bg/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-4 lg:top-2">
        <div role="group" aria-label="Filter by position" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {[undefined, ...POSITIONS].map((pos) => {
            const active = pos === position;
            return (
              <button
                key={pos ?? "all"}
                type="button"
                aria-pressed={active}
                title={pos ? POSITION_NAMES[pos] : "All positions"}
                onClick={() => update({ position: pos ?? null })}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-colors",
                  active ? "border-primary bg-primary text-primary-fg" : "border-border bg-surface text-muted hover:text-fg",
                )}
              >
                {pos ?? "All"}
                {pos && <span className="sr-only"> ({POSITION_NAMES[pos]})</span>}
              </button>
            );
          })}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex-1">
            <SchoolCombobox
              label="Filter by school"
              hideLabel
              placeholder="Filter by school, e.g. Ghana"
              value={schoolText}
              onTextChange={setSchoolText}
              onSelect={(s) => {
                setSchoolText(s?.name ?? "");
                update({ school: s?.name ?? null });
              }}
            />
          </div>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
              Clear filters
            </Button>
          )}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {q.isSuccess ? `${players.length}${q.hasNextPage ? " or more" : ""} players found` : ""}
      </p>

      {q.isLoading ? (
        <CardGridSkeleton />
      ) : q.isError ? (
        <ErrorState message={errorMessage(q.error)} onRetry={() => q.refetch()} />
      ) : players.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No players match"
          action={
            hasFilters ? (
              <Button variant="outline" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
                Clear filters
              </Button>
            ) : undefined
          }
        >
          {hasFilters ? "Try another position or a shorter school name." : "No one has built a profile yet. Be the first!"}
        </EmptyState>
      ) : (
        <>
          <PlayerGrid>
            <AnimatePresence initial={false}>
              {players.map((p) => (
                <PlayerCard key={p.id} player={toCardData(p)} />
              ))}
            </AnimatePresence>
          </PlayerGrid>
          <InfiniteLoader hasNextPage={!!q.hasNextPage} isFetchingNextPage={q.isFetchingNextPage} fetchNextPage={() => q.fetchNextPage()} itemCount={players.length} />
        </>
      )}
    </Page>
  );
}
