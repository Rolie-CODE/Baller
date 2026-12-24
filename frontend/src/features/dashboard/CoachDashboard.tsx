import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import { ArrowRight, ExternalLink, Pencil, Plus, School, Users } from "lucide-react";
import { teamsApi } from "@/api/endpoints";
import type { UserOut } from "@/api/types";
import { keys } from "@/lib/queryKeys";
import { Avatar } from "@/components/ui/avatar";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, SectionTitle } from "@/components/ui/card";
import { Modal } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { PageSkeleton, Skeleton } from "@/components/ui/skeleton";
import { Page, PageHeader } from "@/components/layout/Page";
import { useMySchool, useSchoolPlayers } from "@/features/schools/hooks";
import { SchoolForm } from "@/features/schools/SchoolForm";
import { useSchoolTeams } from "@/features/teams/hooks";
import { TeamForm } from "@/features/teams/TeamForm";
import { RecentlyViewed } from "./RecentlyViewed";

export function CoachDashboard({ user }: { user: UserOut }) {
  const navigate = useNavigate();
  const { data: school, isLoading } = useMySchool();
  const teams = useSchoolTeams(school?.id);
  const players = useSchoolPlayers(school?.id);
  const rosters = useQueries({
    queries: (teams.data ?? []).map((t) => ({ queryKey: keys.roster(t.id), queryFn: () => teamsApi.roster(t.id) })),
  });
  const [editing, setEditing] = useState(false);
  const [addingTeam, setAddingTeam] = useState(false);

  if (isLoading) return <PageSkeleton />;

  if (!school) {
    return (
      <Page>
        <PageHeader eyebrow="Coach" title={`Hey, coach ${user.username}`} />
        <Card className="court-texture p-6 sm:p-10">
          <School className="h-8 w-8 text-primary-ink" aria-hidden />
          <h2 className="mt-4 font-display text-3xl uppercase">Put your program on Baller</h2>
          <p className="mt-2 max-w-lg text-muted">Create your school, add a team, and start building rosters players can be proud of.</p>
          <ButtonLink to="/onboarding/coach" size="lg" className="mt-6">
            Create your school <ArrowRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
        </Card>
      </Page>
    );
  }

  const teamList = teams.data ?? [];
  const totalRostered = rosters.reduce((n, r) => n + (r.data?.length ?? 0), 0);

  return (
    <Page className="space-y-10">
      <PageHeader eyebrow="Coach dashboard" title={school.name} actions={
        <>
          <Button onClick={() => setAddingTeam(true)}>
            <Plus className="h-4 w-4" aria-hidden /> New team
          </Button>
          <Button variant="outline" onClick={() => setEditing(true)}>
            <Pencil className="h-4 w-4" aria-hidden /> Edit school
          </Button>
        </>
      }>
        {school.location ?? "Manage your school, teams and rosters in one place."}
      </PageHeader>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Teams", value: teams.isLoading ? null : teamList.length },
          { label: "Rostered", value: rosters.some((r) => r.isLoading) ? null : totalRostered },
          { label: "Players at school", value: players.isLoading ? null : (players.data?.length ?? 0) },
        ].map((s) => (
          <Card key={s.label} className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-muted">{s.label}</p>
            {s.value == null ? <Skeleton className="mt-2 h-8 w-12" /> : <p className="mt-1 font-display text-3xl">{s.value}</p>}
          </Card>
        ))}
      </div>

      <section aria-labelledby="teams-h">
        <SectionTitle
          id="teams-h"
          action={
            <Link to={`/schools/${school.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-primary-ink hover:underline">
              School page <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </Link>
          }
        >
          Teams and rosters
        </SectionTitle>
        {teams.isLoading ? (
          <Skeleton className="h-32" />
        ) : teamList.length === 0 ? (
          <EmptyState icon={Users} title="No teams yet" action={<Button onClick={() => setAddingTeam(true)}>Create your first team</Button>}>
            Teams get their own page and roster.
          </EmptyState>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {teamList.map((t, i) => {
              const r = rosters[i];
              const members = r?.data ?? [];
              return (
                <Card key={t.id} className="flex flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-xl uppercase">{t.name}</h3>
                      <p className="text-sm text-muted">{r?.isLoading ? "Loading roster…" : `${members.length} ${members.length === 1 ? "player" : "players"}`}</p>
                    </div>
                    <ButtonLink to={`/teams/${t.id}`} size="sm" variant="secondary">
                      Manage roster
                    </ButtonLink>
                  </div>
                  {members.length > 0 ? (
                    <ul className="mt-4 flex -space-x-2" aria-label={`${t.name} roster`}>
                      {members.slice(0, 8).map((m) => (
                        <li key={m.player_id}>
                          <Link to={`/players/${m.player_id}`} title={`${m.player.first_name} ${m.player.last_name}`}>
                            <Avatar
                              src={m.player.profile_image_url}
                              alt={`${m.player.first_name} ${m.player.last_name}`}
                              first={m.player.first_name}
                              last={m.player.last_name}
                              className="h-10 w-10 rounded-full ring-2 ring-surface"
                              textClassName="text-xs"
                            />
                          </Link>
                        </li>
                      ))}
                      {members.length > 8 && (
                        <li className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-2 text-xs font-bold ring-2 ring-surface">+{members.length - 8}</li>
                      )}
                    </ul>
                  ) : (
                    !r?.isLoading && <p className="mt-4 text-sm text-muted">Empty roster. Add your first player.</p>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <RecentlyViewed />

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
    </Page>
  );
}
