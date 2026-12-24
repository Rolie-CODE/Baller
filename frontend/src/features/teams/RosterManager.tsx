import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { UserMinus, Users } from "lucide-react";
import type { RosterMemberOut, TeamOut } from "@/api/types";
import { errorMessage, isStatus } from "@/api/errors";
import { Button } from "@/components/ui/button";
import { SectionTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { CardGridSkeleton } from "@/components/ui/skeleton";
import { PlayerCard, PlayerGrid, toCardData } from "@/components/domain/PlayerCard";
import { fullName } from "@/lib/utils";
import { useAddToRoster, useRemoveFromRoster, useRoster } from "./hooks";
import { AddPlayerPanel } from "./AddPlayerPanel";

export function RosterManager({ team, canManage }: { team: TeamOut; canManage: boolean }) {
  const roster = useRoster(team.id);
  const remove = useRemoveFromRoster(team.id);
  const add = useAddToRoster(team.id);
  const [pending, setPending] = useState<RosterMemberOut | null>(null);
  const members = roster.data ?? [];

  async function confirmRemove() {
    const m = pending;
    if (!m) return;
    setPending(null);
    try {
      await remove.mutateAsync(m.player_id);
      toast.success(`${fullName(m.player)} was removed from ${team.name}.`, {
        description: "Their team history is kept.",
        action: {
          label: "Undo",
          onClick: () =>
            add.mutate(
              { player: m.player, jersey_number: m.jersey_number, start_date: m.start_date },
              {
                onSuccess: () => toast.success(`${fullName(m.player)} is back on the roster.`),
                onError: (err) => toast.error(errorMessage(err)),
              },
            ),
        },
      });
    } catch (err) {
      if (isStatus(err, 403)) toast.error("Only the coach who runs this school can change its rosters.");
      else toast.error(errorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      {canManage && roster.isSuccess && <AddPlayerPanel team={team} roster={members} />}
      <section aria-labelledby="roster-h">
        <SectionTitle id="roster-h">Roster{roster.isSuccess ? ` · ${members.length}` : ""}</SectionTitle>
        {roster.isLoading ? (
          <CardGridSkeleton count={4} />
        ) : roster.isError ? (
          <ErrorState message={errorMessage(roster.error)} onRetry={() => roster.refetch()} />
        ) : members.length === 0 ? (
          <EmptyState icon={Users} title="Empty roster">
            {canManage ? "Search for players above to build your roster." : "No players on this team yet."}
          </EmptyState>
        ) : (
          <PlayerGrid>
            <AnimatePresence initial={false}>
              {members.map((m) => (
                <PlayerCard
                  key={m.player_id}
                  player={toCardData(m.player, m.jersey_number)}
                  footer={
                    canManage ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full text-danger"
                        onClick={() => setPending(m)}
                        disabled={m.id < 0}
                        aria-label={`Remove ${fullName(m.player)} from roster`}
                      >
                        <UserMinus className="h-4 w-4" aria-hidden /> Remove
                      </Button>
                    ) : undefined
                  }
                />
              ))}
            </AnimatePresence>
          </PlayerGrid>
        )}
      </section>
      <ConfirmDialog
        open={!!pending}
        onOpenChange={(o) => !o && setPending(null)}
        title="Remove from roster?"
        description={pending ? `${fullName(pending.player)} will leave ${team.name}. Their team history is kept.` : ""}
        confirmLabel="Remove"
        danger
        onConfirm={confirmRemove}
      />
    </div>
  );
}
