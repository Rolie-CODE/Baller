import type { PlayerProfileOut } from "@/api/types";

export interface CompletenessStep {
  key: string;
  label: string;
  done: boolean;
  /** Why it matters, written as a next step. */
  hint: string;
}

export function profileCompleteness(p: PlayerProfileOut | null | undefined) {
  const steps: CompletenessStep[] = [
    { key: "basics", label: "Name and position", done: !!p, hint: "Create your profile so coaches can find you." },
    { key: "school", label: "School", done: !!p?.school_id, hint: "Add your school to appear in school searches." },
    { key: "photo", label: "Photo", done: !!p?.profile_image_url, hint: "Add a photo. Profiles with a face get noticed." },
    { key: "body", label: "Height and weight", done: !!p?.height && !!p?.weight, hint: "Add your height and weight. Scouts filter on size." },
    { key: "jersey", label: "Jersey number", done: p?.jersey_number != null, hint: "Add your jersey number so people recognise you on court." },
    { key: "dob", label: "Date of birth", done: !!p?.date_of_birth, hint: "Add your date of birth so coaches know your age group." },
    { key: "bio", label: "Bio", done: !!p?.bio?.trim(), hint: "Write a short bio: your game, your goals, your highlights." },
  ];
  const done = steps.filter((s) => s.done).length;
  return { steps, percent: Math.round((done / steps.length) * 100), next: steps.filter((s) => !s.done) };
}
