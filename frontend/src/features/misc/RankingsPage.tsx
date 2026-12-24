import { Trophy } from "lucide-react";
import { POSITIONS, POSITION_NAMES } from "@/api/types";
import { Page, PageHeader } from "@/components/layout/Page";
import { PositionBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { ComingSoon } from "@/components/domain/ComingSoon";

export default function RankingsPage() {
  return (
    <Page>
      <PageHeader eyebrow="Rankings" title="Position rankings">
        Rankings will be built from real game stats. We won't show any rankings until there's real data behind them.
      </PageHeader>
      <ComingSoon title="Rankings by position">Once game stats are live, players will be ranked within each position.</ComingSoon>
      <ul className="mt-6 grid gap-3 sm:grid-cols-5">
        {POSITIONS.map((p) => (
          <li key={p} className="rounded-2xl border border-dashed border-border p-4 text-center">
            <PositionBadge position={p} className="text-base" />
            <p className="mt-2 text-sm font-semibold">{POSITION_NAMES[p]}</p>
            <p className="text-xs text-muted">Coming soon</p>
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-col items-center text-center">
        <Trophy className="h-8 w-8 text-primary-ink" aria-hidden />
        <p className="mt-2 max-w-md text-muted">In the meantime, get ahead: a complete profile will be ready to rank when stats go live.</p>
        <ButtonLink to="/players" className="mt-4" variant="outline">
          Explore players
        </ButtonLink>
      </div>
    </Page>
  );
}
