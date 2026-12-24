import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  const pct = ((current + 1) / steps.length) * 100;
  return (
    <div>
      <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-muted">
        <span>
          Step {current + 1} of {steps.length}
        </span>
        <span className="text-primary-ink">{steps[current]}</span>
      </div>
      <div
        className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface-2"
        role="progressbar"
        aria-label="Onboarding progress"
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-valuenow={current + 1}
        aria-valuetext={`Step ${current + 1} of ${steps.length}: ${steps[current]}`}
      >
        <motion.div className="h-full rounded-full bg-primary" animate={{ width: `${pct}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
      </div>
      <ol className="mt-4 hidden gap-2 sm:flex">
        {steps.map((s, i) => (
          <li key={s} className={cn("flex flex-1 items-center gap-2 text-xs font-semibold", i <= current ? "text-fg" : "text-muted")}>
            <span
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px]",
                i < current ? "bg-success text-[#03200f]" : i === current ? "bg-primary text-primary-fg" : "bg-surface-2",
              )}
              aria-hidden
            >
              {i < current ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
}
