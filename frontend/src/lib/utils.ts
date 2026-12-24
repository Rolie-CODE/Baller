import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** 75 -> 6′3″ (heights are stored in inches). */
export function formatHeight(inches?: number | null): string | null {
  if (inches == null || inches <= 0) return null;
  const rounded = Math.round(inches);
  return `${Math.floor(rounded / 12)}′${rounded % 12}″`;
}

/** Weights are stored in pounds. */
export function formatWeight(lbs?: number | null): string | null {
  if (lbs == null || lbs <= 0) return null;
  return `${Math.round(lbs)} lb`;
}

export function ageFrom(dateOfBirth?: string | null, today = new Date()): number | null {
  if (!dateOfBirth) return null;
  const dob = new Date(`${dateOfBirth}T00:00:00`);
  if (Number.isNaN(dob.getTime())) return null;
  let age = today.getFullYear() - dob.getFullYear();
  const beforeBirthday =
    today.getMonth() < dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate());
  if (beforeBirthday) age -= 1;
  return age >= 0 ? age : null;
}

export function initials(...parts: (string | null | undefined)[]): string {
  return parts
    .filter(Boolean)
    .map((p) => p!.trim()[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);
}

export function fullName(p: { first_name: string; last_name: string }) {
  return `${p.first_name} ${p.last_name}`;
}

export function formatDate(iso?: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}
