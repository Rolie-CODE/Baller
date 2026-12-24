import { Link } from "react-router-dom";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2 ${className}`} aria-label="Baller home">
      <svg viewBox="0 0 64 64" className="h-8 w-8" aria-hidden>
        <circle cx="32" cy="32" r="28" fill="var(--primary)" />
        <path d="M4 32h56M32 4v56M12 12c10 8 10 32 0 40M52 12c-10 8-10 32 0 40" stroke="#1a0d05" strokeWidth="3.5" fill="none" />
      </svg>
      <span className="font-display text-2xl uppercase italic tracking-tight">Baller</span>
    </Link>
  );
}
