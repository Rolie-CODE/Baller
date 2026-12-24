import { motion } from "framer-motion";
import { ArrowRight, BarChart3, School, Trophy, UserRound, Users } from "lucide-react";
import { useAuth } from "@/auth/context";
import { errorMessage } from "@/api/errors";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CardGridSkeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { useDocumentTitle } from "@/components/layout/Page";
import { PlayerCard, PlayerGrid, toCardData } from "@/components/domain/PlayerCard";
import { CourtLines } from "@/features/auth/AuthShell";
import { usePlayersPreview } from "@/features/players/hooks";

const features = [
  { icon: UserRound, title: "Your profile", text: "Position, size, jersey, bio and photo. One link that says who you are." },
  { icon: School, title: "Your school", text: "Link your school and show up wherever people search for it." },
  { icon: Users, title: "Your team", text: "Coaches build rosters, so your team history follows you." },
  { icon: BarChart3, title: "Your stats", text: "Game stats and season averages.", soon: true },
  { icon: Trophy, title: "Rankings", text: "See where you stand at your position.", soon: true },
];

export default function LandingPage() {
  useDocumentTitle("Basketball player discovery");
  const { user } = useAuth();
  const preview = usePlayersPreview({}, 8);

  return (
    <div>
      <section className="court-texture relative overflow-hidden border-b border-border">
        <CourtLines className="pointer-events-none absolute -right-32 -top-20 h-[40rem] w-[40rem] text-fg/[0.05]" />
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-20">
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-3 py-1 text-xs font-bold uppercase tracking-widest text-primary-ink backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-primary" aria-hidden /> Player discovery
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="mt-6 max-w-4xl font-display text-5xl uppercase leading-[0.88] sm:text-7xl lg:text-8xl"
          >
            Your game
            <br />
            deserves to be <span className="italic text-primary-ink">seen.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-6 max-w-xl text-lg text-muted">
            Baller is where players build their basketball profile, link their school and team, and get found by the people who matter.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mt-8 flex flex-wrap gap-3">
            {user ? (
              <ButtonLink to="/dashboard" size="lg">
                Go to My Court <ArrowRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
            ) : (
              <>
                <ButtonLink to="/signup" size="lg">
                  Create your profile <ArrowRight className="h-4 w-4" aria-hidden />
                </ButtonLink>
                <ButtonLink to="/signup?role=COACH" size="lg" variant="outline">
                  I'm a coach
                </ButtonLink>
              </>
            )}
            <ButtonLink to="/players" size="lg" variant="ghost">
              Explore players
            </ButtonLink>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6" aria-labelledby="live-h">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary-ink">Live on Baller</p>
            <h2 id="live-h" className="font-display text-3xl uppercase sm:text-4xl">
              Fresh faces
            </h2>
          </div>
          <ButtonLink to="/players" variant="ghost" size="sm">
            See all <ArrowRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
        </div>
        {preview.isLoading ? (
          <CardGridSkeleton count={4} />
        ) : preview.isError ? (
          <ErrorState message={errorMessage(preview.error)} onRetry={() => preview.refetch()} />
        ) : preview.data && preview.data.length > 0 ? (
          <PlayerGrid>
            {preview.data.map((p) => (
              <PlayerCard key={p.id} player={toCardData(p)} />
            ))}
          </PlayerGrid>
        ) : (
          <EmptyState icon={UserRound} title="The court is empty" action={<ButtonLink to="/signup">Be the first player</ButtonLink>}>
            No player profiles yet. Yours could be the first one people see.
          </EmptyState>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6" aria-labelledby="how-h">
        <h2 id="how-h" className="mb-6 font-display text-3xl uppercase sm:text-4xl">
          How you get discovered
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {features.map(({ icon: Icon, title, text, soon }, i) => (
            <motion.div key={title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
              <Card className="h-full p-5">
                <div className="flex items-center justify-between">
                  <Icon className="h-6 w-6 text-primary-ink" aria-hidden />
                  {soon && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">Coming soon</span>}
                </div>
                <h3 className="mt-4 font-display text-lg uppercase">{title}</h3>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
