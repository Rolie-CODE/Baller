import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { MapPin, Pencil, Plus, SchoolIcon, Trash2, UserPlus, Users } from "lucide-react";
import { useAuth } from "@/auth/context";
import { canManageSchool } from "@/auth/permissions";
import { errorMessage, isStatus } from "@/api/errors";
import { Page, useDocumentTitle } from "@/components/layout/Page";
import { Button, ButtonLink } from "@/components/ui/button";
import { SectionTitle } from "@/components/ui/card";
import { ConfirmDialog, Modal } from "@/components/ui/dialog";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { CardGridSkeleton, PageSkeleton, Skeleton } from "@/components/ui/skeleton";
import { SchoolLogo, TeamCard } from "@/components/domain/SchoolCard";
import { PlayerCard, PlayerGrid, toCardData } from "@/components/domain/PlayerCard";
import { ShareButton } from "@/components/domain/ShareButton";
import { useSchoolTeams } from "@/features/teams/hooks";
import { TeamForm } from "@/features/teams/TeamForm";
import { useDeleteSchool, useSchool, useSchoolPlayers } from "./hooks";
import { SchoolForm } from "./SchoolForm";

export default function SchoolPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: school, isLoading, error, refetch } = useSchool(id);
  const teams = useSchoolTeams(school?.id);
  const players = useSchoolPlayers(school?.id);
  const remove = useDeleteSchool();
  const [editing, setEditing] = useState(false);
  const [addingTeam, setAddingTeam] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  useDocumentTitle(school?.name ?? "School");

  if (isLoading) return <PageSkeleton />;
  if (isStatus(error, 404))
    return (
      <Page>
        <EmptyState icon={SchoolIcon} title="School not found" action={<ButtonLink to="/schools">All schools</ButtonLink>} />
      </Page>
    );
  if (error || !school)
    return (
      <Page>
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      </Page>
    );

  const manage = canManageSchool(user, school);

  async function onDelete() {
    try {
      await remove.mutateAsync(school!.id);
      toast.success(`${school!.name} was deleted.`);
      navigate("/schools", { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setConfirmDelete(false);
    }
  }

  return (
    <div>
      <section className="court-texture border-b border-border bg-surface/50">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:px-6 sm:py-12">
          <SchoolLogo school={school} className="h-24 w-24 shrink-0 rounded-3xl text-3xl" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary-ink">School</p>
            <h1 className="font-display text-3xl uppercase leading-none sm:text-5xl">{school.name}</h1>
            {school.location && (
              <p className="mt-2 flex items-center gap-1.5 text-muted">
                <MapPin className="h-4 w-4" aria-hidden /> {school.location}
              </p>
            )}
            {school.description && <p className="mt-3 max-w-2xl">{school.description}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <ShareButton title={`${school.name} on Baller`} />
            {manage && (
              <>
                <Button variant="outline" onClick={() => setEditing(true)}>
                  <Pencil className="h-4 w-4" aria-hidden /> Edit
                </Button>
                <Button variant="ghost" onClick={() => setConfirmDelete(true)} aria-label="Delete school" className="text-danger">
                  <Trash2 className="h-4 w-4" aria-hidden />
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      <Page className="space-y-10">
        <section aria-labelledby="teams-h">
          <SectionTitle
            id="teams-h"
            action={
              manage && (
                <Button size="sm" onClick={() => setAddingTeam(true)}>
                  <Plus className="h-4 w-4" aria-hidden /> New team
                </Button>
              )
            }
          >
            Teams
          </SectionTitle>
          {teams.isLoading ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
          ) : teams.data && teams.data.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {teams.data.map((t) => (
                <TeamCard key={t.id} team={t} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Users}
              title="No teams yet"
              action={manage && <Button onClick={() => setAddingTeam(true)}>Create the first team</Button>}
            >
              {manage ? "Create a team to start building a roster." : "This school hasn't added any teams yet."}
            </EmptyState>
          )}
        </section>

        <section aria-labelledby="players-h">
          <SectionTitle id="players-h">Players{players.data ? ` · ${players.data.length}` : ""}</SectionTitle>
          {players.isLoading ? (
            <CardGridSkeleton count={4} />
          ) : players.data && players.data.length > 0 ? (
            <PlayerGrid>
              {players.data.map((p) => (
                <PlayerCard key={p.id} player={toCardData(p)} />
              ))}
            </PlayerGrid>
          ) : (
            <EmptyState icon={UserPlus} title="No players yet" action={!user && <ButtonLink to="/signup">Create a player profile</ButtonLink>}>
              Players appear here when they link {school.name} on their profile.
            </EmptyState>
          )}
        </section>
      </Page>

      <Modal open={editing} onOpenChange={setEditing} title="Edit school">
        <SchoolForm school={school} onDone={() => setEditing(false)} />
      </Modal>
      <Modal open={addingTeam} onOpenChange={setAddingTeam} title="New team" description={`A new team at ${school.name}.`}>
        <TeamForm
          schoolId={school.id}
          onDone={(t) => {
            setAddingTeam(false);
            navigate(`/teams/${t.id}`);
          }}
        />
      </Modal>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete ${school.name}?`}
        description="This deletes the school and all of its teams and rosters. Players keep their profiles. This can't be undone."
        confirmLabel="Delete school"
        danger
        loading={remove.isPending}
        onConfirm={onDelete}
      />
    </div>
  );
}
