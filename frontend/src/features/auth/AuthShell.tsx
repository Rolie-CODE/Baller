import type { ReactNode } from "react";
import { Logo } from "@/app/Logo";
import { ThemeToggle } from "@/app/AccountMenu";

/** Full-screen split layout for login and sign-up. */
export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="court-texture relative hidden overflow-hidden border-r border-border bg-surface lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Logo />
        <div>
          <p className="font-display text-6xl uppercase leading-[0.9] xl:text-7xl">
            Get <span className="text-primary-ink">seen.</span>
            <br />
            Get <span className="text-primary-ink">picked.</span>
          </p>
          <p className="mt-6 max-w-md text-lg text-muted">Your profile, your school, your team: one link that tells coaches who you are.</p>
        </div>
        <CourtLines className="pointer-events-none absolute -bottom-24 -right-24 h-[28rem] w-[28rem] text-fg/[0.06]" />
      </div>
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between lg:justify-end">
          <span className="lg:hidden">
            <Logo />
          </span>
          <ThemeToggle />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="font-display text-4xl uppercase">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-8 text-center text-sm text-muted">{footer}</div>
        </div>
      </div>
    </div>
  );
}

export function CourtLines({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <circle cx="100" cy="100" r="95" />
      <circle cx="100" cy="100" r="30" />
      <path d="M5 100h190M100 5v190" />
      <path d="M30 30c25 25 25 115 0 140M170 30c-25 25-25 115 0 140" />
    </svg>
  );
}
