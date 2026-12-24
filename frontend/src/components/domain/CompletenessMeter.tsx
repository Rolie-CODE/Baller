import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle2, Circle, ArrowRight } from "lucide-react";
import type { PlayerProfileOut } from "@/api/types";
import { Card } from "@/components/ui/card";
import { profileCompleteness } from "@/features/players/completeness";

export function CompletenessMeter({ player }: { player: PlayerProfileOut }) {
  const { percent, steps, next } = profileCompleteness(player);
  return (
    <Card className="p-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-muted">Profile strength</p>
          <p className="font-display text-4xl">{percent}%</p>
        </div>
        {next.length === 0 ? (
          <span className="rounded-full bg-success/15 px-3 py-1 text-xs font-bold text-success">All-star profile</span>
        ) : (
          <Link to={`/players/${player.id}/edit`} className="inline-flex items-center gap-1 text-sm font-semibold text-primary-ink hover:underline">
            Improve <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        )}
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Profile completeness">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[#ff8a47] to-[#ff6b1a]"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
      {next[0] && <p className="mt-3 text-sm font-medium">Next: {next[0].hint}</p>}
      <ul className="mt-4 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {steps.map((s) => (
          <li key={s.key} className="flex items-center gap-2 text-sm">
            {s.done ? <CheckCircle2 className="h-4 w-4 text-success" aria-hidden /> : <Circle className="h-4 w-4 text-muted" aria-hidden />}
            <span className={s.done ? "text-muted line-through" : ""}>{s.label}</span>
            <span className="sr-only">{s.done ? "(done)" : "(to do)"}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
