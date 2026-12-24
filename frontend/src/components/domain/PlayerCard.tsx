import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { School } from "lucide-react";
import type { PlayerProfileOut, Position } from "@/api/types";
import { Avatar } from "@/components/ui/avatar";
import { PositionBadge } from "@/components/ui/badge";
import { cn, formatHeight } from "@/lib/utils";
import { prefetchPlayer } from "@/features/players/hooks";

export interface PlayerCardData {
  id: number;
  first_name: string;
  last_name: string;
  position: Position;
  profile_image_url: string | null;
  jersey_number?: number | null;
  height?: number | null;
  schoolName?: string | null;
}

export function toCardData(p: PlayerProfileOut, jersey?: number | null): PlayerCardData {
  return {
    id: p.id,
    first_name: p.first_name,
    last_name: p.last_name,
    position: p.position,
    profile_image_url: p.profile_image_url,
    jersey_number: jersey ?? p.jersey_number,
    height: p.height,
    schoolName: p.school?.name ?? null,
  };
}

export function PlayerCard({ player, footer, className }: { player: PlayerCardData; footer?: React.ReactNode; className?: string }) {
  const qc = useQueryClient();
  const name = `${player.first_name} ${player.last_name}`;
  const height = formatHeight(player.height);
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={cn("group relative overflow-hidden rounded-2xl border border-border bg-surface transition-shadow hover:shadow-[0_18px_40px_-18px_var(--primary)]", className)}
    >
      <Link
        to={`/players/${player.id}`}
        onMouseEnter={() => prefetchPlayer(qc, player.id)}
        onFocus={() => prefetchPlayer(qc, player.id)}
        className="block focus-visible:outline-offset-[-3px]"
      >
        <div className="relative aspect-[4/5] overflow-hidden">
          <Avatar
            src={player.profile_image_url}
            alt={`Photo of ${name}`}
            first={player.first_name}
            last={player.last_name}
            variant="subtle"
            className="h-full w-full transition-transform duration-300 group-hover:scale-105"
            textClassName="text-5xl"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
          <div className="absolute left-2.5 top-2.5">
            <PositionBadge position={player.position} />
          </div>
          {player.jersey_number != null && (
            <div className="absolute right-2.5 top-1.5 font-display text-3xl text-white/90 drop-shadow" aria-label={`Jersey number ${player.jersey_number}`}>
              #{player.jersey_number}
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 p-3 text-white">
            <h3 className="font-display text-base uppercase leading-tight sm:text-lg">
              {player.first_name}
              <br />
              {player.last_name}
            </h3>
            <p className="mt-1 flex items-center gap-1 truncate text-xs text-white/80">
              {player.schoolName ? (
                <>
                  <School className="h-3 w-3 shrink-0" aria-hidden />
                  <span className="truncate">{player.schoolName}</span>
                </>
              ) : (
                <span>Free agent</span>
              )}
              {height && <span className="ml-auto shrink-0 font-semibold">{height}</span>}
            </p>
          </div>
        </div>
      </Link>
      {footer && <div className="border-t border-border p-2">{footer}</div>}
    </motion.article>
  );
}

export function PlayerGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4", className)}>{children}</div>;
}
