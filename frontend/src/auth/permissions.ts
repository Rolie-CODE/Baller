import type { PlayerProfileOut, SchoolOut, TeamOut, UserOut } from "@/api/types";

// These mirror the backend rules so the UI can hide actions a user can't take.
// The server still decides: every mutation also handles 403.

export const isAdmin = (u: UserOut | null | undefined) => u?.role === "ADMIN";

export function canCreatePlayerProfile(u: UserOut | null | undefined) {
  return u?.role === "PLAYER" || u?.role === "ADMIN";
}

export function canEditPlayer(u: UserOut | null | undefined, p: Pick<PlayerProfileOut, "user_id"> | null | undefined) {
  if (!u || !p) return false;
  return u.role === "ADMIN" || p.user_id === u.id;
}

export function canManageSchool(u: UserOut | null | undefined, s: Pick<SchoolOut, "created_by_user_id"> | null | undefined) {
  if (!u || !s) return false;
  if (u.role === "ADMIN") return true;
  return u.role === "COACH" && s.created_by_user_id === u.id;
}

export function canManageTeam(u: UserOut | null | undefined, t: Pick<TeamOut, "school"> | null | undefined) {
  if (!u || !t) return false;
  if (u.role === "ADMIN") return true;
  return u.role === "COACH" && !!t.school && t.school.created_by_user_id === u.id;
}
