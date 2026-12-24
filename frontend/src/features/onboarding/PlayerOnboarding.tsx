import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Page, useDocumentTitle } from "@/components/layout/Page";
import { PageSkeleton } from "@/components/ui/skeleton";
import { applyServerErrors, errorMessage } from "@/api/errors";
import { useCreatePlayer, useMyProfile } from "@/features/players/hooks";
import { BioAndPhotoFields, BodyAndJerseyFields, NameAndPositionFields, SchoolField } from "@/features/players/PlayerFields";
import { emptyPlayerForm, formToCreate, playerFormSchema, PLAYER_FIELDS, type PlayerFormValues } from "@/features/players/schema";
import { Stepper } from "./Stepper";

const STEPS: { title: string; heading: string; text: string; fields: (keyof PlayerFormValues)[] }[] = [
  { title: "You", heading: "Who are you on the court?", text: "Your name and position are the first thing coaches see.", fields: ["first_name", "last_name", "position"] },
  { title: "Size", heading: "Size and number", text: "Scouts filter on size. Leave anything blank if you'd rather not say.", fields: ["height", "weight", "jersey_number", "date_of_birth"] },
  { title: "School", heading: "Where do you play?", text: "Link your school to show up in school searches and on its page.", fields: ["school_id"] },
  { title: "Story", heading: "Tell your story", text: "A photo and a short bio turn a name into a player.", fields: ["bio", "profile_image_url"] },
];

export default function PlayerOnboarding() {
  useDocumentTitle("Build your profile");
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const myProfile = useMyProfile();
  const create = useCreatePlayer();
  const form = useForm<PlayerFormValues>({ resolver: zodResolver(playerFormSchema), defaultValues: emptyPlayerForm, mode: "onTouched" });

  // Already have a profile? Onboarding is done.
  useEffect(() => {
    if (myProfile.data) navigate(`/players/${myProfile.data.id}`, { replace: true });
  }, [myProfile.data, navigate]);

  if (myProfile.isLoading) return <PageSkeleton />;

  const last = step === STEPS.length - 1;

  async function next() {
    const ok = await form.trigger(STEPS[step].fields);
    if (!ok) return;
    if (!last) {
      setDirection(1);
      setStep((s) => s + 1);
      return;
    }
    await submit();
  }

  const submit = form.handleSubmit(async (values) => {
    try {
      const p = await create.mutateAsync(formToCreate(values));
      toast.success("Your profile is live. Welcome to Baller!");
      navigate(`/players/${p.id}`, { replace: true });
    } catch (err) {
      if (applyServerErrors(err, form.setError, PLAYER_FIELDS)) {
        // Jump back to the first step with an error.
        const idx = STEPS.findIndex((s) => s.fields.some((f) => form.getFieldState(f).error));
        if (idx >= 0) setStep(idx);
        return;
      }
      toast.error(errorMessage(err));
    }
  });

  return (
    <Page className="max-w-2xl">
      <Stepper steps={STEPS.map((s) => s.title)} current={step} />
      <Card className="mt-6 overflow-hidden p-5 sm:p-8">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void next();
          }}
        >
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={step}
              custom={direction}
              initial={{ opacity: 0, x: 24 * direction }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 * direction }}
              transition={{ duration: 0.2 }}
            >
              <h1 className="font-display text-2xl uppercase sm:text-3xl">{STEPS[step].heading}</h1>
              <p className="mb-6 mt-1 text-muted">{STEPS[step].text}</p>
              {step === 0 && <NameAndPositionFields form={form} />}
              {step === 1 && <BodyAndJerseyFields form={form} />}
              {step === 2 && <SchoolField form={form} />}
              {step === 3 && <BioAndPhotoFields form={form} />}
            </motion.div>
          </AnimatePresence>
          <div className="mt-8 flex items-center justify-between gap-3">
            <Button
              variant="ghost"
              onClick={() => {
                setDirection(-1);
                setStep((s) => s - 1);
              }}
              disabled={step === 0}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden /> Back
            </Button>
            <div className="flex gap-2">
              {step > 0 && !last && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setDirection(1);
                    setStep((s) => s + 1);
                  }}
                >
                  Skip
                </Button>
              )}
              <Button type="submit" loading={form.formState.isSubmitting}>
                {last ? "Publish profile" : "Continue"} {!last && <ArrowRight className="h-4 w-4" aria-hidden />}
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </Page>
  );
}
