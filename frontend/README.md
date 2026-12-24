# Baller frontend

The web app for Baller, a basketball player discovery platform. Players build profiles and link their school and team, coaches run their school and rosters, and visitors browse and discover players.

Built with React 19, TypeScript, Vite, Tailwind CSS 4, TanStack Query, React Router, React Hook Form with Zod, Framer Motion, Radix UI and Sonner. Tests use Vitest and React Testing Library.

![Landing page](docs/screenshots/landing.png)

## Setup

Requirements: Node.js 22.12 or newer (Vitest needs it), plus the backend in `../backend`.

```bash
cd frontend
npm install
cp .env.example .env      # then edit if your API is not on localhost:8000
```

### Environment variables

| Variable | Default | What it does |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8000` | Base URL of the Baller API |

The backend must allow the frontend's origin through CORS. It reads `CORS_ORIGINS` (comma-separated, default `http://localhost:5173`) from `backend/.env`. If you serve the frontend from another host or port, add it there.

## Running it against the backend

In one terminal, start the API:

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload          # http://localhost:8000
```

In another terminal, start the frontend:

```bash
cd frontend
npm run dev                        # http://localhost:5173
```

The API seeds three schools on first start. Sign up as a coach to create a school and team, and as a player to build a profile.

**Admin accounts** can't be created through sign-up (the API refuses the `ADMIN` role there). To try the admin area, change a user's `role` to `ADMIN` in the database by hand.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check, then build to `dist/` |
| `npm run preview` | Serve the built app |
| `npm run test` | Run the test suite once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run lint` | ESLint |

`npm run test` goes through `scripts/vitest.mjs`. On Windows, a terminal opened at `c:\…` (lower-case drive) makes Vitest load two copies of itself and fail with "failed to find the current suite". The wrapper starts Vitest from the upper-case path. On other systems it just passes through.

## Screens

| Route | Screen | Who |
|---|---|---|
| `/` | **Landing.** Hero, a live preview of real players from the API, sign-up and explore buttons, and how discovery works (stats and rankings marked as coming soon). | Everyone |
| `/signup`, `/login` | **Sign up and log in.** Sign-up asks "I'm a player" or "I'm a coach", checks fields inline with the backend's rules, and shows password strength. Errors such as "email already registered" appear on the right field. | Guests |
| `/onboarding/player` | **Player profile builder.** Four steps with a progress bar: name and position, size and jersey, school (type-to-search), bio and photo. Every step after the first can be skipped. | Players |
| `/onboarding/coach` | **Coach setup.** Create your school, then your first team. | Coaches |
| `/players` | **Discover.** Player cards filtered by position chips and type-to-search school. Filters live in the URL (`?position=PG&school=Ghana`) so searches can be shared. Infinite scroll with a "Load more" fallback. | Everyone |
| `/players/:id` | **Player profile.** Hero with photo, name, position, jersey, school, height (ft/in), weight (lb) and age; bio; current teams; a "Coming soon" stats section and ranking card; more players at the same position; a share button. Owners and admins see Edit. | Everyone |
| `/players/:id/edit` | **Edit profile.** Every field, with only changed fields sent. Danger zone to delete the profile. | Owner, admin |
| `/schools`, `/schools/:id` | **Schools.** List of schools; a school page with info, teams and players. The owning coach or an admin can edit or delete the school and add teams. | Everyone |
| `/teams/:id` | **Team.** The active roster as player cards. The owning coach or an admin can search for players (this school or everyone), set a jersey number, and remove a player with confirmation and an Undo toast. | Everyone |
| `/dashboard` | **My Court.** Players: profile card, profile-strength meter with next steps, recently viewed, players at your school, players in your position. Coaches: school, team and player counts, every team with its roster, quick actions. Admins: link to the admin area. | Signed in |
| `/admin` | **Admin.** Tabs for schools and teams (create, edit, delete) and players (edit, delete). | Admin only |
| `/rankings` | **Rankings.** "Coming soon", with no made-up numbers. | Everyone |

The account menu (top right on mobile, bottom of the sidebar on desktop) shows the user and their role, links to My Court and their profile, toggles light/dark mode and logs out.

| | |
|---|---|
| ![Discover](docs/screenshots/discover.png) | ![Player profile](docs/screenshots/player.png) |
| ![Team page for its coach](docs/screenshots/team-coach.png) | ![Player dashboard](docs/screenshots/player-dashboard.png) |
| ![Coach dashboard](docs/screenshots/coach-dashboard.png) | ![Player profile on mobile](docs/screenshots/player-mobile.png) ![Discover on mobile, light mode](docs/screenshots/discover-mobile-light.png) |

## How it's built

```
src/
  api/          Typed API client: types mirroring backend/schemas.py, endpoints, error helpers
  auth/         Session (token storage), AuthProvider, route guards, permission checks
  app/          Providers, routes, layout (sidebar, bottom nav, account menu)
  components/
    ui/         Buttons, form fields, cards, badges, skeletons, dialogs, empty states
    domain/     Player and school cards, school picker, infinite loader, share, completeness meter
    layout/     Page container and header
  features/     One folder per area: auth, onboarding, players, schools, teams, dashboard, admin, landing
  lib/          Query keys, theme, recently viewed, formatting helpers
  test/         Test setup, a fake API helper and the test suites
```

- **Server data** goes through TanStack Query. List results also fill the per-item cache, so opening a player from a list is instant. Hovering or focusing a player card prefetches the profile.
- **Optimistic updates** on profile edits, school and team edits, and roster add and remove. A failed request rolls the change back and shows a toast.
- **Errors** are always written for people. 422 validation errors are placed on the matching form field, and known 409 conflicts (username taken, school name taken, player already on a team) get their own messages.
- **Permissions** are mirrored in `src/auth/permissions.ts` to hide actions a user can't take. The server still decides: every mutation handles 403.
- **Sessions:** any 401 on a request that sent a token ends the session and sends the user to `/login?next=<where they were>`. After logging in they go back there.
- **Motion** is small (card lift, page fade, progress fill) and turns off with `prefers-reduced-motion`.
- **Accessibility:** labelled inputs with linked hints and errors, visible focus rings, keyboard-operable comboboxes, tabs and dialogs, a skip link, and alt text or labels on images.

### Token storage

The access token is kept in memory and in `localStorage` (`src/auth/session.ts`).

- **Why:** the token survives a reload and is shared across tabs, so users don't have to log in again on every visit. The backend issues a bearer token in the response body with no refresh token or cookie, so the browser has to store it somewhere.
- **Trade-off:** any script running on the page can read `localStorage`, so an XSS bug could leak the token. The mitigations here are that React escapes output by default, the app renders no user-supplied HTML, and tokens expire (60 minutes by default).
- **Safer alternative:** have the backend set the token in an `HttpOnly`, `Secure`, `SameSite` cookie, ideally with short-lived access tokens and a refresh endpoint. That needs backend changes.

## Working around API gaps

The API is missing a few endpoints. The frontend works around them, at some cost:

| Need | Workaround | Better fix |
|---|---|---|
| The signed-in player's own profile | Page through `GET /players` until `user_id` matches `/auth/me`, then remember the profile id in `localStorage` so later visits need one request. | `GET /players/me` |
| The coach's own school | Page through `GET /schools` until `created_by_user_id` matches. | `GET /schools/me`, or a filter |
| A player's teams | Load the teams at the player's school and check each active roster. Teams at other schools aren't found. | `GET /players/{id}/teams` |
| Search players by name (roster "add player" box) | Load players (this school, or everyone up to 1,000) and filter by name in the browser. | A `name` filter on `GET /players` |
| School type-to-search | Load all schools once and filter in the browser. | A `name` filter on `GET /schools` |
| Totals for lists | Lists have no count, so infinite scroll stops when a page comes back short. | A total-count header |

Other API behaviour to know about:

- **Clearing a field:** the edit form sends `null` for an optional field the user empties. The committed backend ignores `null` in PATCH requests, so the old value stays. A backend change that makes `null` clear the field was in progress, uncommitted, while this was built. Once it lands, clearing works with no frontend change.
- **Jersey numbers on a roster** can only be set when adding a player. There's no endpoint to change them afterwards.
- **Undo after removing a player** adds them back, which creates a new roster row. The earlier row stays in their history.
- **Rosters don't check the school:** the API lets a coach add any player, including one from another school. The add-player box shows each player's school and defaults to "This school".

## Not built yet

Games, game stats, season averages and rankings don't exist in the API yet. The layout leaves room for them: a "Season stats" section and a "Position ranking" card on the player page, a Rankings item in the navigation, and a Rankings page. All show "Coming soon". No placeholder numbers are shown as if they were real.
