import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { Page, useDocumentTitle } from "@/components/layout/Page";
import { PageSkeleton } from "@/components/ui/skeleton";
import { SchoolForm } from "@/features/schools/SchoolForm";
import { TeamForm } from "@/features/teams/TeamForm";
import { useMySchool } from "@/features/schools/hooks";
import { useSchoolTeams } from "@/features/teams/hooks";
import { Stepper } from "./Stepper";

export default function CoachOnboarding() {
  useDocumentTitle("Set up your program");
  const navigate = useNavigate();
  const mySchool = useMySchool();
  const school = mySchool.data ?? null;
  const teams = useSchoolTeams(school?.id);

  if (mySchool.isLoading || (school && teams.isLoading)) return <PageSkeleton />;

  const step = school ? 1 : 0;
  const done = !!school && (teams.data?.length ?? 0) > 0;

  return (
    <Page className="max-w-2xl">
      <Stepper steps={["Your school", "First team"]} current={step} />
      <motion.div key={step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="mt-6 p-5 sm:p-8">
          {done ? (
            <div className="text-center">
              <h1 className="font-display text-3xl uppercase">You're all set</h1>
              <p className="mt-2 text-muted">Your school and team are live. Head to your dashboard to build rosters.</p>
              <ButtonLink to="/dashboard" className="mt-6">
                Go to dashboard
              </ButtonLink>
            </div>
          ) : step === 0 ? (
            <>
              <h1 className="font-display text-2xl uppercase sm:text-3xl">Create your school</h1>
              <p className="mb-6 mt-1 text-muted">You can run one school on Baller. Players link to it from their profiles.</p>
              <SchoolForm onDone={() => mySchool.refetch()} submitLabel="Create school and continue" />
            </>
          ) : (
            <>
              <h1 className="font-display text-2xl uppercase sm:text-3xl">Create your first team</h1>
              <p className="mb-6 mt-1 text-muted">
                Teams at <strong className="text-fg">{school!.name}</strong> get their own page and roster.
              </p>
              <TeamForm schoolId={school!.id} onDone={(t) => navigate(`/teams/${t.id}`)} submitLabel="Create team" />
            </>
          )}
        </Card>
      </motion.div>
    </Page>
  );
}
