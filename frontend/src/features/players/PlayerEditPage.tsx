import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { useAuth } from "@/auth/context";
import { canEditPlayer } from "@/auth/permissions";
import { applyServerErrors, errorMessage, isStatus } from "@/api/errors";
import type { PlayerProfileOut } from "@/api/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { ErrorState } from "@/components/ui/empty-state";
import { PageSkeleton } from "@/components/ui/skeleton";
import { Page, PageHeader } from "@/components/layout/Page";
import { useDeletePlayer, usePlayer, useUpdatePlayer } from "./hooks";
import { BioAndPhotoFields, BodyAndJerseyFields, NameAndPositionFields, SchoolField } from "./PlayerFields";
import { formToUpdate, playerFormSchema, playerToForm, PLAYER_FIELDS, type PlayerFormValues } from "./schema";

export function PlayerForm({ player, onSaved }: { player: PlayerProfileOut; onSaved: (p: PlayerProfileOut) => void }) {
  const update = useUpdatePlayer(player.id);
  const form = useForm<PlayerFormValues>({ resolver: zodResolver(playerFormSchema), defaultValues: playerToForm(player), mode: "onTouched" });

  const onSubmit = form.handleSubmit(async (values) => {
    const body = formToUpdate(values, player);
    if (Object.keys(body).length === 0) {
      toast.message("Nothing to save. Everything is up to date.");
      onSaved(player);
      return;
    }
    try {
      const saved = await update.mutateAsync(body);
      toast.success("Profile saved.");
      onSaved(saved);
    } catch (err) {
      if (isStatus(err, 403)) {
        toast.error("You can only edit your own profile.");
        return;
      }
      if (!applyServerErrors(err, form.setError, PLAYER_FIELDS)) toast.error(errorMessage(err));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <Card className="space-y-5 p-5 sm:p-6">
        <h2 className="font-display text-lg uppercase">Basics</h2>
        <NameAndPositionFields form={form} />
      </Card>
      <Card className="space-y-5 p-5 sm:p-6">
        <h2 className="font-display text-lg uppercase">Size and number</h2>
        <BodyAndJerseyFields form={form} />
      </Card>
      <Card className="space-y-5 p-5 sm:p-6">
        <h2 className="font-display text-lg uppercase">School</h2>
        <SchoolField form={form} />
      </Card>
      <Card className="space-y-5 p-5 sm:p-6">
        <h2 className="font-display text-lg uppercase">Bio and photo</h2>
        <BioAndPhotoFields form={form} />
      </Card>
      <div className="sticky bottom-20 z-10 flex justify-end lg:bottom-4">
        <Button type="submit" size="lg" loading={form.formState.isSubmitting} className="shadow-2xl">
          Save profile
        </Button>
      </div>
    </form>
  );
}

export default function PlayerEditPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: player, isLoading, error, refetch } = usePlayer(id);
  const remove = useDeletePlayer();
  const [confirm, setConfirm] = useState(false);

  if (isLoading) return <PageSkeleton />;
  if (error || !player)
    return (
      <Page>
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      </Page>
    );
  if (!canEditPlayer(user, player)) {
    return <Navigate to={`/players/${player.id}`} replace />;
  }

  const isOwn = player.user_id === user?.id;

  async function onDelete() {
    try {
      await remove.mutateAsync(player!.id);
      toast.success(isOwn ? "Your profile has been deleted." : "Profile deleted.");
      navigate(isOwn ? "/dashboard" : "/admin", { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setConfirm(false);
    }
  }

  return (
    <Page className="max-w-3xl">
      <PageHeader eyebrow="Edit profile" title={`${player.first_name} ${player.last_name}`}>
        Changes show up on the profile straight away.
      </PageHeader>
      <PlayerForm player={player} onSaved={(p) => navigate(`/players/${p.id}`)} />
      <Card className="mt-10 border-danger/40 p-5 sm:p-6">
        <h2 className="font-display text-lg uppercase text-danger">Danger zone</h2>
        <p className="mt-1 text-sm text-muted">Deleting removes the profile and its team history. This can't be undone.</p>
        <Button variant="danger" className="mt-4" onClick={() => setConfirm(true)}>
          <Trash2 className="h-4 w-4" aria-hidden /> Delete profile
        </Button>
      </Card>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Delete this profile?"
        description={`${player.first_name} ${player.last_name}'s profile and team history will be removed for good.`}
        confirmLabel="Delete profile"
        danger
        loading={remove.isPending}
        onConfirm={onDelete}
      />
    </Page>
  );
}
