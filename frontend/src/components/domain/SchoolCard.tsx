import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Users } from "lucide-react";
import type { SchoolOut, TeamOut } from "@/api/types";
import { Avatar } from "@/components/ui/avatar";

export function SchoolLogo({ school, className }: { school: Pick<SchoolOut, "name" | "logo_url">; className?: string }) {
  const words = school.name.split(/\s+/).filter((w) => /^[A-Z]/.test(w));
  return (
    <Avatar
      src={school.logo_url}
      alt={`${school.name} logo`}
      first={words[0] ?? school.name}
      last={words[1]}
      className={className ?? "h-12 w-12 rounded-xl"}
      textClassName="text-base"
    />
  );
}

export function SchoolCard({ school }: { school: SchoolOut }) {
  return (
    <motion.div whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 30 }}>
      <Link
        to={`/schools/${school.id}`}
        className="flex h-full items-center gap-4 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-primary/60"
      >
        <SchoolLogo school={school} className="h-14 w-14 shrink-0 rounded-xl" />
        <div className="min-w-0">
          <h3 className="font-bold leading-snug">{school.name}</h3>
          {school.location && (
            <p className="mt-0.5 flex items-center gap-1 text-sm text-muted">
              <MapPin className="h-3.5 w-3.5" aria-hidden /> {school.location}
            </p>
          )}
        </div>
      </Link>
    </motion.div>
  );
}

export function TeamCard({ team, extra }: { team: TeamOut; extra?: React.ReactNode }) {
  return (
    <motion.div whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400, damping: 30 }}>
      <Link
        to={`/teams/${team.id}`}
        className="flex h-full flex-col rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-primary/60"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary-ink">
            <Users className="h-5 w-5" aria-hidden />
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-bold">{team.name}</h3>
            {team.school && <p className="truncate text-sm text-muted">{team.school.name}</p>}
          </div>
        </div>
        {team.description && <p className="mt-3 line-clamp-2 text-sm text-muted">{team.description}</p>}
        {extra}
      </Link>
    </motion.div>
  );
}
