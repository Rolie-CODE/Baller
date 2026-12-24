import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { POSITION_NAMES, type Position } from "@/api/types";

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold text-fg", className)}
      {...props}
    />
  );
}

const positionColors: Record<Position, string> = {
  PG: "bg-[#ff6b1a] text-[#1a0d05]",
  SG: "bg-[#ffc21a] text-[#1f1600]",
  SF: "bg-[#3ccf86] text-[#03200f]",
  PF: "bg-[#7d9bff] text-[#050d29]",
  C: "bg-[#e879f9] text-[#2a0530]",
};

export function PositionBadge({ position, full, className }: { position: Position; full?: boolean; className?: string }) {
  return (
    <span
      className={cn("inline-flex items-center rounded-lg px-2 py-0.5 font-display text-xs uppercase", positionColors[position] ?? "bg-surface-2", className)}
      title={POSITION_NAMES[position]}
    >
      {full ? POSITION_NAMES[position] : position}
      {!full && <span className="sr-only"> ({POSITION_NAMES[position]})</span>}
    </span>
  );
}
