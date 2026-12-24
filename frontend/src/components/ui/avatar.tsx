import { useState } from "react";
import { cn, initials } from "@/lib/utils";

/** Photo if we have a working URL, otherwise bold initials on a court-orange gradient. */
export function Avatar({ src, alt, first, last, className, textClassName }: {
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
        "flex items-center justify-center bg-gradient-to-br from-[#ff8a47] via-[#ff6b1a] to-[#b8380a] font-display text-[#1a0d05]",
        className,
      )}
    >
      <span aria-hidden className={cn("text-3xl", textClassName)}>
        {initials(first, last) || "?"}
      </span>
    </div>
  );
}
