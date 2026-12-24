import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarDays, Pencil, Ruler, School, Shirt, UserX, Users, Weight } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/auth/context";
import { canEditPlayer } from "@/auth/permissions";
import { isStatus, errorMessage } from "@/api/errors";
import { POSITION_NAMES } from "@/api/types";
import { Avatar } from "@/components/ui/avatar";
import { PositionBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, SectionTitle } from "@/components/ui/card";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { PageSkeleton, Skeleton } from "@/components/ui/skeleton";
import { Page, useDocumentTitle } from "@/components/layout/Page";
import { ComingSoon } from "@/components/domain/ComingSoon";
import { ShareButton } from "@/components/domain/ShareButton";
import { PlayerCard, PlayerGrid, toCardData } from "@/components/domain/PlayerCard";
import { addRecentPlayer, removeRecentPlayer } from "@/lib/recent";
import { ageFrom, formatDate, formatHeight, formatWeight, fullName } from "@/lib/utils";
import { usePlayer, usePlayerTeams, usePlayersPreview } from "./hooks";

function Stat({ icon: Icon, label, value }: { icon: typeof Ruler; label: string; value: string | null }) {
  return (
    <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10 backdrop-blur">
      <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-white/70">
        <Icon className="h-3.5 w-3.5" aria-hidden /> {label}
      </dt>
      <dd className="mt-1 font-display text-2xl text-white">{value ?? <span className="text-white/60">—</span>}</dd>
    </div>
  );
}

export default function PlayerPage() {
  const id = Number(useParams().id);
  const { user } = useAuth();
  const { data: player, isLoading, error, refetch } = usePlayer(id);
  const teams = usePlayerTeams(player);
  const similar = usePlayersPreview({ position: player?.position }, 9, !!player);
  useDocumentTitle(player ? fullName(player) : "Player");

  useEffect(() => {
    if (player) addRecentPlayer(player);
  }, [player]);
  useEffect(() => {
    if (isStatus(error, 404)) removeRecentPlayer(id);
  }, [error, id]);

  if (isLoading) return <PageSkeleton />;
  if (isStatus(error, 404))
    return (
      <Page>
        <EmptyState icon={UserX} title="Player not found" action={<ButtonLink to="/players">Discover players</ButtonLink>}>
          This profile may have been removed.
        </EmptyState>
      </Page>
    );
  if (error || !player)
    return (
      <Page>
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      </Page>
    );

  const name = fullName(player);
  const age = ageFrom(player.date_of_birth);
  const editable = canEditPlayer(user, player);
  const others = (similar.data ?? []).filter((p) => p.id !== player.id).slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0d0f15] text-white">
        <div className="absolute inset-0 opacity-40">
          <Avatar src={player.profile_image_url} alt="" first={player.first_name} last={player.last_name} className="h-full w-full scale-110 blur-2xl" textClassName="hidden" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d0f15] via-[#0d0f15]/80 to-[#0d0f15]/40" />
        {player.jersey_number != null && (
          <span aria-hidden className="pointer-events-none absolute -right-4 -top-10 select-none font-display text-[14rem] leading-none text-white/[0.06] sm:text-[20rem]">
            {player.jersey_number}
          </span>
        )}
        <div className="relative mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-8 pt-8 sm:flex-row sm:items-end sm:px-6 sm:pb-10 sm:pt-14">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 20 }}>
            <Avatar
              src={player.profile_image_url}
              alt={`Photo of ${name}`}
              first={player.first_name}
              last={player.last_name}
              className="h-36 w-36 rounded-3xl ring-4 ring-white/10 sm:h-48 sm:w-48"
              textClassName="text-6xl"
            />
          </motion.div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <PositionBadge position={player.position} full className="text-sm" />
              {player.jersey_number != null && <span className="rounded-lg bg-white/10 px-2 py-0.5 font-display text-sm">#{player.jersey_number}</span>}
            </div>
            <h1 className="mt-3 font-display text-4xl uppercase leading-[0.9] sm:text-6xl">
              {player.first_name}
              <br />
              <span className="text-[#ff8a47]">{player.last_name}</span>
            </h1>
            {player.school ? (
              <Link to={`/schools/${player.school.id}`} className="mt-3 inline-flex items-center gap-1.5 text-white/85 hover:text-white hover:underline">
                <School className="h-4 w-4" aria-hidden /> {player.school.name}
              </Link>
            ) : (
              <p className="mt-3 text-white/70">No school linked yet</p>
            )}
          </div>
          <div className="flex gap-2">
            <ShareButton title={`${name} on Baller`} text={`Check out ${name}, ${POSITION_NAMES[player.position]}, on Baller.`} className="border-white/20 text-white hover:bg-white/10" />
            {editable && (
              <ButtonLink to={`/players/${player.id}/edit`}>
                <Pencil className="h-4 w-4" aria-hidden /> Edit
              </ButtonLink>
            )}
          </div>
        </div>
        <dl className="relative mx-auto grid max-w-6xl grid-cols-2 gap-3 px-4 pb-8 sm:grid-cols-4 sm:px-6">
          <Stat icon={Ruler} label="Height" value={formatHeight(player.height)} />
          <Stat icon={Weight} label="Weight" value={formatWeight(player.weight)} />
          <Stat icon={Shirt} label="Jersey" value={player.jersey_number != null ? `#${player.jersey_number}` : null} />
          <Stat icon={CalendarDays} label="Age" value={age != null ? String(age) : null} />
        </dl>
      </section>

      <Page className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          <section aria-labelledby="about">
            <SectionTitle id="about">About</SectionTitle>
            <Card className="p-5">
              {player.bio ? (
                <p className="whitespace-pre-line leading-relaxed">{player.bio}</p>
              ) : (
                <p className="text-muted">{editable ? "Add a bio so coaches know your game and your goals." : `${player.first_name} hasn't written a bio yet.`}</p>
              )}
              {player.date_of_birth && <p className="mt-4 text-sm text-muted">Born {formatDate(player.date_of_birth)}</p>}
            </Card>
          </section>

          <section aria-labelledby="stats">
            <SectionTitle id="stats">Season stats</SectionTitle>
            <ComingSoon title="Game stats" labels={["PTS", "REB", "AST", "STL", "BLK", "GP"]}>
              Game-by-game stats and season averages are on the way. When they land, they'll show up here.
            </ComingSoon>
          </section>

          {others.length > 0 && (
            <section aria-labelledby="similar">
              <SectionTitle id="similar">More {POSITION_NAMES[player.position]}s</SectionTitle>
              <PlayerGrid className="lg:grid-cols-4">
                {others.map((p) => (
                  <PlayerCard key={p.id} player={toCardData(p)} />
                ))}
              </PlayerGrid>
            </section>
          )}
        </div>

        <aside className="space-y-8">
          <section aria-labelledby="teams">
            <SectionTitle id="teams">Teams</SectionTitle>
            {teams.isLoading ? (
              <Skeleton className="h-20" />
            ) : teams.data && teams.data.length > 0 ? (
              <ul className="space-y-2">
                {teams.data.map(({ team, membership }) => (
                  <li key={team.id}>
                    <Link to={`/teams/${team.id}`} className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-3 hover:border-primary/60">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary-ink">
                        <Users className="h-5 w-5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{team.name}</span>
                        <span className="block text-xs text-muted">{membership.start_date ? `Since ${formatDate(membership.start_date)}` : "Active roster"}</span>
                      </span>
                      {membership.jersey_number != null && <span className="font-display text-lg">#{membership.jersey_number}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted">
                {player.school ? "Not on a team roster at this school yet." : "Teams show up here once the player links a school and joins a roster."}
              </p>
            )}
          </section>
          <ComingSoon title="Position ranking">Rankings by position will show where players stand.</ComingSoon>
        </aside>
      </Page>
    </div>
  );
}
