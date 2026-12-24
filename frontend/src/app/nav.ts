import { Compass, Home, LayoutDashboard, School, Shield, Trophy, type LucideIcon } from "lucide-react";
import type { Role, UserOut } from "@/api/types";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  roles?: Role[];
  auth?: boolean;
  soon?: boolean;
}

export const NAV: NavItem[] = [
  { to: "/", label: "Home", icon: Home },
  { to: "/players", label: "Discover", icon: Compass },
  { to: "/schools", label: "Schools", icon: School },
  { to: "/rankings", label: "Rankings", icon: Trophy, soon: true },
  { to: "/dashboard", label: "My Court", icon: LayoutDashboard, auth: true },
  { to: "/admin", label: "Admin", icon: Shield, roles: ["ADMIN"] },
];

export function navFor(user: UserOut | null) {
  return NAV.filter((n) => (n.roles ? !!user && n.roles.includes(user.role) : n.auth ? !!user : true));
}
