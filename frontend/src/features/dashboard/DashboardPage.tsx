import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import { Shield } from "lucide-react";
import { useAuth } from "@/auth/context";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Page, PageHeader, useDocumentTitle } from "@/components/layout/Page";
import { PlayerHome } from "./PlayerHome";
import { CoachDashboard } from "./CoachDashboard";
import { RecentlyViewed } from "./RecentlyViewed";

export default function DashboardPage() {
  useDocumentTitle("My Court");
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if ((location.state as { forbidden?: boolean } | null)?.forbidden) {
      toast.error("That page isn't available for your account.");
      window.history.replaceState({}, "");
    }
  }, [location.state]);

  if (!user) return null;
  if (user.role === "COACH") return <CoachDashboard user={user} />;
  if (user.role === "ADMIN")
    return (
      <Page className="space-y-10">
        <PageHeader eyebrow="Admin" title={`Hey, ${user.username}`} />
        <Card className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
          <Shield className="h-8 w-8 text-primary-ink" aria-hidden />
          <div className="flex-1">
            <h2 className="font-display text-xl uppercase">Admin area</h2>
            <p className="text-sm text-muted">Manage every school, team and player profile.</p>
          </div>
          <ButtonLink to="/admin">Open admin</ButtonLink>
        </Card>
        <RecentlyViewed />
      </Page>
    );
  return <PlayerHome user={user} />;
}
