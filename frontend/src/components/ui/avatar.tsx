import { useState } from "react";
import { cn, initials } from "@/lib/utils";

/** Photo if we have a working URL, otherwise bold initials on a court-orange gradient. */
export function Avatar({ src, alt, first, last, className, textClassName, variant = "bold" }: {
  /** bold: orange fill (avatars). subtle: dark court tone with orange initials (cards in grids). */
  variant?: "bold" | "subtle";
  src?: string | null;
  alt: string;
  first?: string | null;
  last?: string | null;
  className?: string;
  textClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={cn("object-cover", className)} />;
  }
  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "flex items-center justify-center font-display",
        variant === "bold"
          ? "bg-gradient-to-br from-[#ff8a47] via-[#ff6b1a] to-[#b8380a] text-[#1a0d05]"
          : "bg-[radial-gradient(circle_at_30%_20%,#4a2a16,#1c140f_60%,#0f0c0a)] text-[#ff8a47]",
        className,
      )}
    >
      <span aria-hidden className={cn("text-3xl", textClassName)}>
        {initials(first, last) || "?"}
      </span>
    </div>
  );
}
