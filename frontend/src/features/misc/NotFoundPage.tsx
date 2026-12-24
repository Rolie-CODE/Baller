import { Compass } from "lucide-react";
import { Page, useDocumentTitle } from "@/components/layout/Page";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFoundPage() {
  useDocumentTitle("Page not found");
  return (
    <Page>
      <EmptyState icon={Compass} title="Air ball" action={<ButtonLink to="/">Back to home</ButtonLink>}>
        We couldn't find that page. It may have moved, or the link may be wrong.
      </EmptyState>
    </Page>
  );
}
