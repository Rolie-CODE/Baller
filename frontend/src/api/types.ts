// Types mirror backend/schemas.py. Keep them in step with the API.

export const POSITIONS = ["PG", "SG", "SF", "PF", "C"] as const;
export type Position = (typeof POSITIONS)[number];

export const POSITION_NAMES: Record<Position, string> = {
  PG: "Point Guard",
  SG: "Shooting Guard",
  SF: "Small Forward",
  PF: "Power Forward",
  C: "Center",
};

export type Role = "PLAYER" | "COACH" | "ADMIN";
export type RegisterRole = Exclude<Role, "ADMIN">;

// --- Auth ---
export interface UserCreate {
  username: string;
  email: string;
  password: string;
  role?: RegisterRole;
}

export interface UserLogin {
  username_or_email: string;
  password: string;
}

export interface Token {
  access_token: string;
  token_type: "bearer" | string;
}

export interface UserOut {
  id: number;
  username: string;
  email: string;
  role: Role;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// --- Schools ---
export interface SchoolCreate {
  name: string;
  location?: string | null;
  description?: string | null;
  logo_url?: string | null;
}

export type SchoolUpdate = Partial<SchoolCreate>;

export interface SchoolOut {
  id: number;
  name: string;
  location: string | null;
  description: string | null;
  logo_url: string | null;
  created_by_user_id: number | null;
  created_at: string;
  updated_at: string;
}

// --- Player profiles ---
export interface PlayerProfileCreate {
  first_name: string;
  last_name: string;
  position: Position;
  date_of_birth?: string | null; // YYYY-MM-DD
  height?: number | null; // inches
  weight?: number | null; // pounds
  jersey_number?: number | null; // 0-99
  school_id?: number | null;
  bio?: string | null;
  profile_image_url?: string | null;
}

export type PlayerProfileUpdate = Partial<PlayerProfileCreate>;

export interface PlayerProfileOut {
  id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  date_of_birth: string | null;
  height: number | null;
  weight: number | null;
  position: Position;
  jersey_number: number | null;
  school_id: number | null;
  school: SchoolOut | null;
  bio: string | null;
  profile_image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface PlayerFilters {
  position?: Position;
  school_id?: number;
  school_name?: string;
}

// --- Teams ---
export interface TeamCreate {
  name: string;
  school_id: number;
  description?: string | null;
}

export interface TeamUpdate {
  name?: string;
  description?: string | null;
}

export interface TeamOut {
  id: number;
  name: string;
  school_id: number;
  description: string | null;
  school: SchoolOut | null;
  created_at: string;
  updated_at: string;
}

export interface TeamFilters {
  school_id?: number;
  school_name?: string;
}

// --- Rosters ---
export interface TeamMembershipCreate {
  player_id: number;
  jersey_number?: number | null;
  start_date?: string | null;
  is_active?: boolean;
}

export interface TeamMembershipOut {
  id: number;
  team_id: number;
  player_id: number;
  jersey_number: number | null;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
}

export interface RosterMemberOut extends TeamMembershipOut {
  player: PlayerProfileOut;
}

// --- Errors ---
export interface ValidationIssue {
  loc: (string | number)[];
  msg: string;
  type?: string;
}

export interface ErrorBody {
  detail?: string | ValidationIssue[];
}
