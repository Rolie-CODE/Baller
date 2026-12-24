import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Pencil, School, Trash2, Users } from "lucide-react";
import { useAuth } from "@/auth/context";
import { canManageTeam } from "@/auth/permissions";
import { errorMessage, isStatus } from "@/api/errors";
import { Page, useDocumentTitle } from "@/components/layout/Page";
import { Button, ButtonLink } from "@/components/ui/button";
import { ConfirmDialog, Modal } from "@/components/ui/dialog";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { PageSkeleton } from "@/components/ui/skeleton";
import { ShareButton } from "@/components/domain/ShareButton";
import { useDeleteTeam, useTeam } from "./hooks";
import { RosterManager } from "./RosterManager";
import { TeamForm } from "./TeamForm";

export default function TeamPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: team, isLoading, error, refetch } = useTeam(id);
  const remove = useDeleteTeam();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  useDocumentTitle(team?.name ?? "Team");

  if (isLoading) return <PageSkeleton />;
  if (isStatus(error, 404))
    return (
      <Page>
        <EmptyState icon={Users} title="Team not found" action={<ButtonLink to="/schools">Browse schools</ButtonLink>} />
      </Page>
    );
  if (error || !team)
    return (
      <Page>
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      </Page>
    );

  const manage = canManageTeam(user, team);

  async function onDelete() {
    try {
      await remove.mutateAsync(team!.id);
      toast.success(`${team!.name} was deleted.`);
      navigate(`/schools/${team!.school_id}`, { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setConfirmDelete(false);
    }
  }

  return (
    <div>
      <section className="court-texture border-b border-border bg-surface/50">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:py-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary-ink">Team</p>
            <h1 className="font-display text-3xl uppercase leading-none sm:text-5xl">{team.name}</h1>
            {team.school && (
              <Link to={`/schools/${team.school.id}`} className="mt-2 inline-flex items-center gap-1.5 text-muted hover:text-fg hover:underline">
                <School className="h-4 w-4" aria-hidden /> {team.school.name}
              </Link>
            )}
            {team.description && <p className="mt-3 max-w-2xl">{team.description}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <ShareButton title={`${team.name} on Baller`} />
            {manage && (
              <>
                <Button variant="outline" onClick={() => setEditing(true)}>
                  <Pencil className="h-4 w-4" aria-hidden /> Edit
                </Button>
                <Button variant="ghost" className="text-danger" aria-label="Delete team" onClick={() => setConfirmDelete(true)}>
                  <Trash2 className="h-4 w-4" aria-hidden />
                </Button>
              </>
            )}
          </div>
        </div>
      </section>
      <Page>
        <RosterManager team={team} canManage={manage} />
      </Page>
      <Modal open={editing} onOpenChange={setEditing} title="Edit team">
        <TeamForm team={team} onDone={() => setEditing(false)} />
      </Modal>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete ${team.name}?`}
        description="The team and its roster history will be removed. Players keep their profiles. This can't be undone."
        confirmLabel="Delete team"
        danger
        loading={remove.isPending}
        onConfirm={onDelete}
      />
    </div>
  );
}
