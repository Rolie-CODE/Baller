import { z } from "zod";
import { POSITIONS, type PlayerProfileCreate, type PlayerProfileOut, type PlayerProfileUpdate, type Position } from "@/api/types";

// Form values are strings (what inputs give us). The rules mirror PlayerProfileCreate in
// backend/schemas.py so people see problems before they submit.

const optionalNumber = (check: (n: number) => boolean, message: string) =>
  z.string().trim().refine((v) => v === "" || (!Number.isNaN(Number(v)) && check(Number(v))), message);

export const playerFormSchema = z.object({
  first_name: z.string().trim().min(1, "Enter a first name").max(50, "First name must be 50 characters or fewer"),
  last_name: z.string().trim().min(1, "Enter a last name").max(50, "Last name must be 50 characters or fewer"),
  position: z.string().refine((v) => (POSITIONS as readonly string[]).includes(v), "Pick your position"),
  date_of_birth: z
    .string()
    .refine((v) => v === "" || !Number.isNaN(new Date(`${v}T00:00:00`).getTime()), "Enter a valid date")
    .refine((v) => v === "" || new Date(`${v}T00:00:00`) <= new Date(), "Date of birth can't be in the future"),
  height: optionalNumber((n) => n > 0, "Height must be greater than 0 (in inches)"),
  weight: optionalNumber((n) => n > 0, "Weight must be greater than 0 (in pounds)"),
  jersey_number: optionalNumber((n) => Number.isInteger(n) && n >= 0 && n <= 99, "Jersey number must be a whole number from 0 to 99"),
  school_id: z.string(),
  school_text: z.string(),
  bio: z.string(),
  profile_image_url: z
    .string()
    .trim()
    .refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "Enter a full image link starting with http:// or https://"),
});

export type PlayerFormValues = z.infer<typeof playerFormSchema>;

export const PLAYER_FIELDS = [
  "first_name",
  "last_name",
  "position",
  "date_of_birth",
  "height",
  "weight",
  "jersey_number",
  "school_id",
  "bio",
  "profile_image_url",
] as const;

export const emptyPlayerForm: PlayerFormValues = {
  first_name: "",
  last_name: "",
  position: "",
  date_of_birth: "",
  height: "",
  weight: "",
  jersey_number: "",
  school_id: "",
  school_text: "",
  bio: "",
  profile_image_url: "",
};

export function playerToForm(p: PlayerProfileOut): PlayerFormValues {
  return {
    first_name: p.first_name,
    last_name: p.last_name,
    position: p.position,
    date_of_birth: p.date_of_birth ?? "",
    height: p.height?.toString() ?? "",
    weight: p.weight?.toString() ?? "",
    jersey_number: p.jersey_number?.toString() ?? "",
    school_id: p.school_id?.toString() ?? "",
    school_text: p.school?.name ?? "",
    bio: p.bio ?? "",
    profile_image_url: p.profile_image_url ?? "",
  };
}

const num = (v: string) => (v.trim() === "" ? null : Number(v));
const str = (v: string) => (v.trim() === "" ? null : v.trim());

export function formToCreate(v: PlayerFormValues): PlayerProfileCreate {
  return {
    first_name: v.first_name.trim(),
    last_name: v.last_name.trim(),
    position: v.position as Position,
    date_of_birth: str(v.date_of_birth),
    height: num(v.height),
    weight: num(v.weight),
    jersey_number: num(v.jersey_number),
    school_id: num(v.school_id),
    bio: str(v.bio),
    profile_image_url: str(v.profile_image_url),
  };
}

/**
 * Only the fields that changed. A cleared optional field is sent as null, which asks the
 * API to clear it. (Older API versions ignore null and keep the old value.)
 */
export function formToUpdate(v: PlayerFormValues, original: PlayerProfileOut): PlayerProfileUpdate {
  const next = formToCreate(v);
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(next) as (keyof PlayerProfileCreate)[]) {
    const before = original[key] ?? null;
    if (next[key] !== before) out[key] = next[key];
  }
  return out as PlayerProfileUpdate;
}
