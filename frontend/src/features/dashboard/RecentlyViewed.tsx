import { Link } from "react-router-dom";
import { History } from "lucide-react";
import { useRecentPlayers, clearRecentPlayers } from "@/lib/recent";
import { Avatar } from "@/components/ui/avatar";
import { PositionBadge } from "@/components/ui/badge";
import { SectionTitle } from "@/components/ui/card";

export function RecentlyViewed({ excludeId }: { excludeId?: number }) {
  const recent = useRecentPlayers().filter((r) => r.id !== excludeId);
  return (
    <section aria-labelledby="recent-h">
      <SectionTitle
        id="recent-h"
        action={
          recent.length > 0 && (
            <button onClick={clearRecentPlayers} className="text-sm font-semibold text-muted hover:text-fg">
              Clear
            </button>
          )
        }
      >
        Recently viewed
      </SectionTitle>
      {recent.length === 0 ? (
        <p className="flex items-center gap-2 rounded-2xl border border-dashed border-border p-4 text-sm text-muted">
          <History className="h-4 w-4 shrink-0" aria-hidden /> Players you look at will show up here so you can find them again.{" "}
          <Link to="/players" className="font-semibold text-primary-ink hover:underline">
            Start exploring
          </Link>
        </p>
      ) : (
        <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {recent.map((r) => (
            <li key={r.id} className="w-28 shrink-0">
              <Link to={`/players/${r.id}`} className="group block text-center">
                <div className="relative">
                  <Avatar
                    src={r.profile_image_url}
                    alt={`Photo of ${r.first_name} ${r.last_name}`}
                    first={r.first_name}
                    last={r.last_name}
                    variant="subtle"
                    className="aspect-square w-full rounded-2xl transition-transform group-hover:-translate-y-1"
                  />
                  <PositionBadge position={r.position} className="absolute bottom-1.5 left-1.5" />
                </div>
                <p className="mt-1.5 truncate text-sm font-semibold">
                  {r.first_name} {r.last_name}
                </p>
                <p className="truncate text-xs text-muted">{r.school_name ?? "Free agent"}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
