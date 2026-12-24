import { School } from "lucide-react";
import { errorMessage } from "@/api/errors";
import { Page, PageHeader } from "@/components/layout/Page";
import { EmptyState, ErrorState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { SchoolCard } from "@/components/domain/SchoolCard";
import { InfiniteLoader } from "@/components/domain/InfiniteLoader";
import { useSchoolsInfinite } from "./hooks";

export default function SchoolsPage() {
  const q = useSchoolsInfinite();
  const schools = q.data?.pages.flat() ?? [];
  return (
    <Page>
      <PageHeader eyebrow="Programs" title="Schools">
        Every school on Baller, with its teams and players.
      </PageHeader>
      {q.isLoading ? (
        <div role="status" aria-label="Loading" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-[88px]" />
          ))}
        </div>
      ) : q.isError ? (
        <ErrorState message={errorMessage(q.error)} onRetry={() => q.refetch()} />
      ) : schools.length === 0 ? (
        <EmptyState icon={School} title="No schools yet">
          Coaches can add their school when they sign up.
        </EmptyState>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {schools.map((s) => (
              <SchoolCard key={s.id} school={s} />
            ))}
          </div>
          <InfiniteLoader hasNextPage={!!q.hasNextPage} isFetchingNextPage={q.isFetchingNextPage} fetchNextPage={() => q.fetchNextPage()} itemCount={schools.length} />
        </>
      )}
    </Page>
  );
}
