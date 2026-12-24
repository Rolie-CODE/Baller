import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Search, UserPlus, X } from "lucide-react";
import { playersApi } from "@/api/endpoints";
import type { PlayerProfileOut, RosterMemberOut, TeamOut } from "@/api/types";
import { errorMessage, isStatus } from "@/api/errors";
import { Avatar } from "@/components/ui/avatar";
import { PositionBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { fetchAllPages } from "@/lib/fetchAll";
import { cn, fullName } from "@/lib/utils";
import { useAddToRoster } from "./hooks";

type Scope = "school" | "all";

/**
 * The API can't search players by name, so we load players (at this school, or everyone)
 * and filter by name in the browser.
 */
export function AddPlayerPanel({ team, roster }: { team: TeamOut; roster: RosterMemberOut[] }) {
  const [scope, setScope] = useState<Scope>("school");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<PlayerProfileOut | null>(null);
  const [jersey, setJersey] = useState("");
  const [jerseyError, setJerseyError] = useState<string | null>(null);
  const add = useAddToRoster(team.id);

  const candidates = useQuery({
    queryKey: ["players", "candidates", scope, scope === "school" ? team.school_id : null],
    queryFn: () =>
      fetchAllPages((page, limit) => playersApi.list(scope === "school" ? { school_id: team.school_id } : {}, { page, limit }), { maxPages: 10 }),
    staleTime: 60_000,
  });

  const onRoster = useMemo(() => new Set(roster.map((m) => m.player_id)), [roster]);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (candidates.data ?? [])
      .filter((p) => !onRoster.has(p.id))
      .filter((p) => !q || fullName(p).toLowerCase().includes(q))
      .slice(0, 8);
  }, [candidates.data, onRoster, query]);

  function choose(p: PlayerProfileOut) {
    setSelected(p);
    setJersey(p.jersey_number?.toString() ?? "");
    setJerseyError(null);
  }

  async function submit() {
    if (!selected) return;
    const n = jersey.trim() === "" ? null : Number(jersey);
    if (n !== null && (!Number.isInteger(n) || n < 0 || n > 99)) {
      setJerseyError("Jersey number must be a whole number from 0 to 99");
      return;
    }
    const player = selected;
    setSelected(null);
    setQuery("");
    try {
      await add.mutateAsync({ player, jersey_number: n });
      toast.success(`${fullName(player)} joined ${team.name}.`);
    } catch (err) {
      if (isStatus(err, 409)) toast.error(`${fullName(player)} is already on this team.`);
      else if (isStatus(err, 403)) toast.error("Only the coach who runs this school can change its rosters.");
      else toast.error(errorMessage(err));
    }
  }

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-display text-lg uppercase">
          <UserPlus className="h-5 w-5 text-primary-ink" aria-hidden /> Add a player
        </h2>
        <div role="group" aria-label="Search scope" className="flex rounded-xl bg-surface-2 p-1 text-sm font-semibold">
          {(["school", "all"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={scope === s}
              onClick={() => setScope(s)}
              className={cn("rounded-lg px-3 py-1.5", scope === s ? "bg-surface text-fg shadow" : "text-muted")}
            >
              {s === "school" ? "This school" : "All players"}
            </button>
          ))}
        </div>
      </div>

      {selected ? (
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-primary/50 bg-primary/5 p-3 sm:flex-row sm:items-end">
          <div className="flex flex-1 items-center gap-3">
            <Avatar src={selected.profile_image_url} alt="" first={selected.first_name} last={selected.last_name} className="h-12 w-12 rounded-xl" textClassName="text-base" />
            <div className="min-w-0">
              <p className="truncate font-bold">{fullName(selected)}</p>
              <p className="truncate text-xs text-muted">{selected.school?.name ?? "No school"}</p>
            </div>
          </div>
          <div className="w-full sm:w-32">
            <label htmlFor="roster-jersey" className="mb-1 block text-xs font-semibold">
              Jersey number
            </label>
            <Input
              id="roster-jersey"
              type="number"
              inputMode="numeric"
              min={0}
              max={99}
              value={jersey}
              onChange={(e) => {
                setJersey(e.target.value);
                setJerseyError(null);
              }}
              aria-invalid={!!jerseyError}
              aria-describedby={jerseyError ? "roster-jersey-error" : undefined}
            />
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" aria-label="Cancel" onClick={() => setSelected(null)}>
              <X className="h-4 w-4" />
            </Button>
            <Button onClick={submit}>Add to roster</Button>
          </div>
          {jerseyError && (
            <p id="roster-jersey-error" role="alert" className="text-xs font-medium text-danger sm:basis-full">
              {jerseyError}
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <Input
              aria-label="Search players by name"
              placeholder="Search by name…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <ul className="mt-3 space-y-1" aria-label="Matching players">
            {candidates.isLoading && <li className="px-2 py-3 text-sm text-muted">Loading players…</li>}
            {candidates.isError && <li className="px-2 py-3 text-sm text-danger">{errorMessage(candidates.error)}</li>}
            {candidates.isSuccess && matches.length === 0 && (
              <li className="px-2 py-3 text-sm text-muted">
                {scope === "school" ? "No more players at this school match. Try “All players”." : "No players match that name."}
              </li>
            )}
            {matches.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => choose(p)}
                  className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-surface-2"
                  aria-label={`Select ${fullName(p)}`}
                >
                  <Avatar src={p.profile_image_url} alt="" first={p.first_name} last={p.last_name} className="h-10 w-10 rounded-lg" textClassName="text-sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{fullName(p)}</span>
                    <span className="block truncate text-xs text-muted">{p.school?.name ?? "No school"}</span>
                  </span>
                  <PositionBadge position={p.position} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
