import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { PlayerProfileOut, SchoolOut, TeamOut } from "@/api/types";
import { errorMessage } from "@/api/errors";
import { Page, PageHeader } from "@/components/layout/Page";
import { Avatar } from "@/components/ui/avatar";
import { PositionBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog, Modal } from "@/components/ui/dialog";
import { ErrorState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { InfiniteLoader } from "@/components/domain/InfiniteLoader";
import { SchoolLogo } from "@/components/domain/SchoolCard";
import { useAllSchools, useDeleteSchool, useSchoolsInfinite } from "@/features/schools/hooks";
import { SchoolForm } from "@/features/schools/SchoolForm";
import { useDeleteTeam, useTeamsInfinite } from "@/features/teams/hooks";
import { TeamForm } from "@/features/teams/TeamForm";
import { useDeletePlayer, usePlayersInfinite } from "@/features/players/hooks";
import { cn, fullName } from "@/lib/utils";

type Tab = "schools" | "teams" | "players";
const TABS: { id: Tab; label: string }[] = [
  { id: "schools", label: "Schools" },
  { id: "teams", label: "Teams" },
  { id: "players", label: "Players" },
];

function Row({ media, title, subtitle, actions }: { media: ReactNode; title: ReactNode; subtitle?: ReactNode; actions: ReactNode }) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      {media}
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{title}</p>
        {subtitle && <p className="truncate text-sm text-muted">{subtitle}</p>}
      </div>
      <div className="flex shrink-0 gap-1">{actions}</div>
    </li>
  );
}

function ListShell({ loading, error, onRetry, children, empty }: { loading: boolean; error: unknown; onRetry: () => void; children: ReactNode; empty: boolean }) {
  if (loading)
    return (
      <div role="status" aria-label="Loading" className="space-y-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
    );
  if (error) return <ErrorState message={errorMessage(error)} onRetry={onRetry} />;
  if (empty) return <p className="rounded-2xl border border-dashed border-border p-6 text-center text-muted">Nothing here yet.</p>;
  return (
    <Card className="overflow-hidden">
      <ul className="divide-y divide-border">{children}</ul>
    </Card>
  );
}

function useConfirmDelete<T>(run: (item: T) => Promise<unknown>, describe: (item: T) => string) {
  const [target, setTarget] = useState<T | null>(null);
  const [busy, setBusy] = useState(false);
  const dialog = (
    <ConfirmDialog
      open={target != null}
      onOpenChange={(o) => !o && setTarget(null)}
      title="Delete for good?"
      description={target ? describe(target) : ""}
      confirmLabel="Delete"
      danger
      loading={busy}
      onConfirm={async () => {
        if (!target) return;
        setBusy(true);
        try {
          await run(target);
          toast.success("Deleted.");
        } catch (err) {
          toast.error(errorMessage(err));
        } finally {
          setBusy(false);
          setTarget(null);
        }
      }}
    />
  );
  return { ask: setTarget, dialog };
}

function SchoolsTab() {
  const q = useSchoolsInfinite(50);
  const del = useDeleteSchool();
  const [edit, setEdit] = useState<SchoolOut | "new" | null>(null);
  const { ask, dialog } = useConfirmDelete<SchoolOut>((s) => del.mutateAsync(s.id), (s) => `${s.name} and all its teams and rosters will be deleted.`);
  const items = q.data?.pages.flat() ?? [];
  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setEdit("new")}>
          <Plus className="h-4 w-4" aria-hidden /> New school
        </Button>
      </div>
      <ListShell loading={q.isLoading} error={q.error} onRetry={() => q.refetch()} empty={items.length === 0}>
        {items.map((s) => (
          <Row
            key={s.id}
            media={<SchoolLogo school={s} className="h-10 w-10 rounded-lg" />}
            title={<Link to={`/schools/${s.id}`} className="hover:underline">{s.name}</Link>}
            subtitle={[s.location, s.created_by_user_id ? `Coach user #${s.created_by_user_id}` : "No coach"].filter(Boolean).join(" · ")}
            actions={
              <>
                <Button variant="ghost" size="icon" aria-label={`Edit ${s.name}`} onClick={() => setEdit(s)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="text-danger" aria-label={`Delete ${s.name}`} onClick={() => ask(s)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            }
          />
        ))}
      </ListShell>
      <InfiniteLoader hasNextPage={!!q.hasNextPage} isFetchingNextPage={q.isFetchingNextPage} fetchNextPage={() => q.fetchNextPage()} itemCount={items.length} />
      <Modal open={edit != null} onOpenChange={(o) => !o && setEdit(null)} title={edit === "new" ? "New school" : "Edit school"}>
        {edit != null && <SchoolForm school={edit === "new" ? undefined : edit} onDone={() => setEdit(null)} />}
      </Modal>
      {dialog}
    </>
  );
}

function TeamsTab() {
  const q = useTeamsInfinite({}, 50);
  const schools = useAllSchools();
  const del = useDeleteTeam();
  const [edit, setEdit] = useState<TeamOut | "new" | null>(null);
  const { ask, dialog } = useConfirmDelete<TeamOut>((t) => del.mutateAsync(t.id), (t) => `${t.name} and its roster history will be deleted.`);
  const items = q.data?.pages.flat() ?? [];
  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setEdit("new")}>
          <Plus className="h-4 w-4" aria-hidden /> New team
        </Button>
      </div>
      <ListShell loading={q.isLoading} error={q.error} onRetry={() => q.refetch()} empty={items.length === 0}>
        {items.map((t) => (
          <Row
            key={t.id}
            media={<span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 font-display text-primary-ink">{t.name[0]}</span>}
            title={<Link to={`/teams/${t.id}`} className="hover:underline">{t.name}</Link>}
            subtitle={t.school?.name}
            actions={
              <>
                <Button variant="ghost" size="icon" aria-label={`Edit ${t.name}`} onClick={() => setEdit(t)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="text-danger" aria-label={`Delete ${t.name}`} onClick={() => ask(t)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            }
          />
        ))}
      </ListShell>
      <InfiniteLoader hasNextPage={!!q.hasNextPage} isFetchingNextPage={q.isFetchingNextPage} fetchNextPage={() => q.fetchNextPage()} itemCount={items.length} />
      <Modal open={edit != null} onOpenChange={(o) => !o && setEdit(null)} title={edit === "new" ? "New team" : "Edit team"}>
        {edit != null && <TeamForm team={edit === "new" ? undefined : edit} schools={schools.data ?? []} onDone={() => setEdit(null)} />}
      </Modal>
      {dialog}
    </>
  );
}

function PlayersTab() {
  const q = usePlayersInfinite({}, 50);
  const del = useDeletePlayer();
  const { ask, dialog } = useConfirmDelete<PlayerProfileOut>((p) => del.mutateAsync(p.id), (p) => `${fullName(p)}'s profile and team history will be deleted.`);
  const items = q.data?.pages.flat() ?? [];
  return (
    <>
      <ListShell loading={q.isLoading} error={q.error} onRetry={() => q.refetch()} empty={items.length === 0}>
        {items.map((p) => (
          <Row
            key={p.id}
            media={<Avatar src={p.profile_image_url} alt="" first={p.first_name} last={p.last_name} className="h-10 w-10 rounded-lg" textClassName="text-sm" />}
            title={
              <span className="flex items-center gap-2">
                <Link to={`/players/${p.id}`} className="truncate hover:underline">{fullName(p)}</Link>
                <PositionBadge position={p.position} />
              </span>
            }
            subtitle={p.school?.name ?? "No school"}
            actions={
              <>
                <ButtonLink to={`/players/${p.id}/edit`} variant="ghost" size="icon" aria-label={`Edit ${fullName(p)}`}>
                  <Pencil className="h-4 w-4" />
                </ButtonLink>
                <Button variant="ghost" size="icon" className="text-danger" aria-label={`Delete ${fullName(p)}`} onClick={() => ask(p)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            }
          />
        ))}
      </ListShell>
      <InfiniteLoader hasNextPage={!!q.hasNextPage} isFetchingNextPage={q.isFetchingNextPage} fetchNextPage={() => q.fetchNextPage()} itemCount={items.length} />
      {dialog}
    </>
  );
}

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("schools");
  return (
    <Page>
      <PageHeader eyebrow="Admin" title="Manage Baller">
        Schools, teams and player profiles across the platform.
      </PageHeader>
      <div role="tablist" aria-label="Admin sections" className="mb-6 inline-flex rounded-xl bg-surface-2 p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => {
              const i = TABS.findIndex((x) => x.id === tab);
              if (e.key === "ArrowRight") setTab(TABS[(i + 1) % TABS.length].id);
              if (e.key === "ArrowLeft") setTab(TABS[(i + TABS.length - 1) % TABS.length].id);
            }}
            tabIndex={tab === t.id ? 0 : -1}
            className={cn("rounded-lg px-4 py-2 text-sm font-semibold", tab === t.id ? "bg-surface text-fg shadow" : "text-muted hover:text-fg")}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "schools" && <SchoolsTab />}
        {tab === "teams" && <TeamsTab />}
        {tab === "players" && <PlayersTab />}
      </div>
    </Page>
  );
}
