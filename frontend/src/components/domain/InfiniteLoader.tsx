import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

/**
 * Loads the next page when the sentinel scrolls into view, with a "Load more" button
 * as a keyboard- and fallback-friendly alternative.
 */
export function InfiniteLoader({ hasNextPage, isFetchingNextPage, fetchNextPage, itemCount }: {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  itemCount: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !hasNextPage || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isFetchingNextPage) fetchNextPage();
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (!hasNextPage) {
    return itemCount > 0 ? <p className="py-8 text-center text-sm text-muted">That's everyone. You've reached the end.</p> : null;
  }
  return (
    <div ref={ref} className="flex justify-center py-8">
      <Button variant="outline" onClick={fetchNextPage} loading={isFetchingNextPage}>
        {isFetchingNextPage ? "Loading…" : "Load more"}
      </Button>
    </div>
  );
}
