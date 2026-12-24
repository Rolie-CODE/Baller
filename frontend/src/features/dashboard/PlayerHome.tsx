import { Link } from "react-router-dom";
import { ArrowRight, Eye, Pencil, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import type { UserOut } from "@/api/types";
import { POSITION_NAMES } from "@/api/types";
import { Avatar } from "@/components/ui/avatar";
import { PositionBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, SectionTitle } from "@/components/ui/card";
import { CardGridSkeleton, PageSkeleton } from "@/components/ui/skeleton";
import { Page, PageHeader } from "@/components/layout/Page";
import { CompletenessMeter } from "@/components/domain/CompletenessMeter";
import { PlayerCard, PlayerGrid, toCardData } from "@/components/domain/PlayerCard";
import { ShareButton } from "@/components/domain/ShareButton";
import { useMyProfile, usePlayersPreview } from "@/features/players/hooks";
import { useSchoolPlayers } from "@/features/schools/hooks";
import { RecentlyViewed } from "./RecentlyViewed";

export function PlayerHome({ user }: { user: UserOut }) {
  const { data: me, isLoading } = useMyProfile();
  const schoolmates = useSchoolPlayers(me?.school_id);
  const samePosition = usePlayersPreview({ position: me?.position }, 9, !!me);

  if (isLoading) return <PageSkeleton />;

  if (!me) {
    return (
      <Page>
        <PageHeader eyebrow="My Court" title={`Hey, ${user.username}`} />
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="court-texture overflow-hidden p-6 sm:p-10">
            <Sparkles className="h-8 w-8 text-primary-ink" aria-hidden />
            <h2 className="mt-4 font-display text-3xl uppercase sm:text-4xl">Build your player profile</h2>
            <p className="mt-2 max-w-lg text-muted">Two minutes, four quick steps. Your profile is your link to coaches, schools and teams.</p>
            <ButtonLink to="/onboarding/player" size="lg" className="mt-6">
              Start building <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </Card>
        </motion.div>
        <div className="mt-10">
          <RecentlyViewed />
        </div>
      </Page>
    );
  }

  const mates = (schoolmates.data ?? []).filter((p) => p.id !== me.id).slice(0, 4);
  const peers = (samePosition.data ?? []).filter((p) => p.id !== me.id && p.school_id !== me.school_id).slice(0, 4);

  return (
    <Page className="space-y-10">
      <PageHeader eyebrow="My Court" title={`Welcome back, ${me.first_name}`} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_1fr]">
        <Card className="flex items-center gap-4 p-5">
          <Avatar src={me.profile_image_url} alt={`Photo of ${me.first_name}`} first={me.first_name} last={me.last_name} className="h-20 w-20 shrink-0 rounded-2xl" />
          <div className="min-w-0 flex-1">
            <PositionBadge position={me.position} />
            <p className="mt-1 truncate font-display text-xl uppercase">
              {me.first_name} {me.last_name}
            </p>
            <p className="truncate text-sm text-muted">{me.school?.name ?? "No school yet"}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <ButtonLink to={`/players/${me.id}`} size="sm" variant="secondary">
                <Eye className="h-4 w-4" aria-hidden /> View
              </ButtonLink>
              <ButtonLink to={`/players/${me.id}/edit`} size="sm" variant="secondary">
                <Pencil className="h-4 w-4" aria-hidden /> Edit
              </ButtonLink>
              <ShareButton title={`${me.first_name} ${me.last_name} on Baller`} path={`/players/${me.id}`} size="sm" />
            </div>
          </div>
        </Card>
        <CompletenessMeter player={me} />
      </div>

      <RecentlyViewed excludeId={me.id} />

      <section aria-labelledby="mates-h">
        <SectionTitle
          id="mates-h"
          action={
            me.school && (
              <Link to={`/schools/${me.school.id}`} className="text-sm font-semibold text-primary-ink hover:underline">
                See all
              </Link>
            )
          }
        >
          Players at your school
        </SectionTitle>
        {!me.school ? (
          <p className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted">
            <Link to={`/players/${me.id}/edit`} className="font-semibold text-primary-ink hover:underline">
              Add your school
            </Link>{" "}
            to see your schoolmates and appear in school searches.
          </p>
        ) : schoolmates.isLoading ? (
          <CardGridSkeleton count={4} />
        ) : mates.length ? (
          <PlayerGrid>
            {mates.map((p) => (
              <PlayerCard key={p.id} player={toCardData(p)} />
            ))}
          </PlayerGrid>
        ) : (
          <p className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted">
            You're the first player from {me.school.name}. Share your profile and bring your teammates on.
          </p>
        )}
      </section>

      <section aria-labelledby="peers-h">
        <SectionTitle
          id="peers-h"
          action={
            <Link to={`/players?position=${me.position}`} className="text-sm font-semibold text-primary-ink hover:underline">
              See all
            </Link>
          }
        >
          Other {POSITION_NAMES[me.position]}s
        </SectionTitle>
        {samePosition.isLoading ? (
          <CardGridSkeleton count={4} />
        ) : peers.length ? (
          <PlayerGrid>
            {peers.map((p) => (
              <PlayerCard key={p.id} player={toCardData(p)} />
            ))}
          </PlayerGrid>
        ) : (
          <p className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted">No other {POSITION_NAMES[me.position].toLowerCase()}s yet.</p>
        )}
      </section>
    </Page>
  );
}
