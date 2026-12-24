import * as DM from "@radix-ui/react-dropdown-menu";
import { Link, useNavigate } from "react-router-dom";
import { LayoutDashboard, LogOut, Moon, Sun, UserRound } from "lucide-react";
import { useAuth } from "@/auth/context";
import { useTheme } from "@/lib/theme";
import { ButtonLink } from "@/components/ui/button";
import { useMyProfile } from "@/features/players/hooks";
import { cn } from "@/lib/utils";

const roleLabel = { PLAYER: "Player", COACH: "Coach", ADMIN: "Admin" } as const;

const item = "flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm outline-none data-[highlighted]:bg-surface-2";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className={cn("flex h-10 w-10 items-center justify-center rounded-xl text-muted hover:bg-surface-2 hover:text-fg", className)}
    >
      {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}

export function AccountMenu({ align = "end" }: { align?: "start" | "end" }) {
  const { user, logout } = useAuth();
  const { data: myProfile } = useMyProfile();
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <ButtonLink to="/login" variant="ghost" size="sm">
          Log in
        </ButtonLink>
        <ButtonLink to="/signup" size="sm">
          Sign up
        </ButtonLink>
      </div>
    );
  }

  return (
    <DM.Root>
      <DM.Trigger
        className="flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-surface-2"
        aria-label={`Account menu for ${user.username}`}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-display text-sm uppercase text-primary-fg">
          {user.username[0]}
        </span>
        <span className="hidden max-w-28 truncate text-sm font-semibold sm:inline">{user.username}</span>
      </DM.Trigger>
      <DM.Portal>
        <DM.Content align={align} sideOffset={8} className="z-50 min-w-60 rounded-2xl border border-border bg-surface p-1.5 shadow-2xl">
          <div className="px-3 py-2.5">
            <p className="truncate font-semibold">{user.username}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
            <span className="mt-2 inline-block rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary-ink">
              {roleLabel[user.role]}
            </span>
          </div>
          <DM.Separator className="my-1 h-px bg-border" />
          <DM.Item className={item} onSelect={() => navigate("/dashboard")}>
            <LayoutDashboard className="h-4 w-4" aria-hidden /> My Court
          </DM.Item>
          {myProfile && (
            <DM.Item asChild className={item}>
              <Link to={`/players/${myProfile.id}`}>
                <UserRound className="h-4 w-4" aria-hidden /> My profile
              </Link>
            </DM.Item>
          )}
          <DM.Item
            className={item}
            onSelect={(e) => {
              e.preventDefault();
              toggle();
            }}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </DM.Item>
          <DM.Separator className="my-1 h-px bg-border" />
          <DM.Item className={cn(item, "text-danger")} onSelect={() => logout()}>
            <LogOut className="h-4 w-4" aria-hidden /> Log out
          </DM.Item>
        </DM.Content>
      </DM.Portal>
    </DM.Root>
  );
}
