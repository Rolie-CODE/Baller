import { BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

/** Placeholder for features the API doesn't have yet. Never shows made-up numbers. */
export function ComingSoon({ title, children, className, labels = [] }: {
  title: string;
  children?: React.ReactNode;
  className?: string;
  labels?: string[];
}) {
  return (
    <section aria-label={title} className={cn("relative overflow-hidden rounded-2xl border border-dashed border-border bg-surface/60 p-6", className)}>
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-primary-ink">
          <BarChart3 className="h-6 w-6" aria-hidden />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-lg uppercase">{title}</h3>
            <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-accent">Coming soon</span>
          </div>
          {children && <p className="mt-1 text-sm text-muted">{children}</p>}
        </div>
      </div>
      {labels.length > 0 && (
        <ul className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6" aria-label="Planned stats">
          {labels.map((l) => (
            <li key={l} className="rounded-xl bg-surface-2 px-2 py-3 text-center">
              <span className="block font-display text-xl text-muted/60" aria-hidden>
                —
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">{l}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
