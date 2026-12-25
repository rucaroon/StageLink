# StageLink

**Connecting Independent Musicians with Venues & Event Organizers.**  
Feel the Beat, Live the Vibe.

StageLink is a Next.js full-stack starter/prototype for discovering independent musicians and gig opportunities, matching artists to events, and managing booking workflows. It is not a streaming, ticketing, or payment platform.

## What's included

- Next.js 14 App Router + React + TypeScript + Tailwind CSS.
- Responsive red/white/black brand system inspired by the StageLink project brief.
- Landing page, musician discovery, gig discovery, login, registration, password reset.
- Role selection for musician, venue owner, and event organizer.
- Protected dashboard shell and dashboard modules for gigs, musicians, bookings, messages, notifications, and profile.
- Supabase browser/server clients and auth middleware.
- PostgreSQL schema, constraints, indexes, auth trigger, booking notification trigger, RLS policies, and Storage buckets.
- Illustrative demo catalog to keep public discovery screens populated before connecting a database.

## Requirements

- Node.js 20 LTS recommended (Node 18.17+ may work with this Next.js version).
- npm.
- A Supabase project for real authentication and persistent data.

## Run in VS Code

1. Extract `stagelink.zip`.
2. Open the extracted `stagelink` folder in VS Code.
3. Open Terminal → New Terminal.
4. Install packages:

   ```bash
   npm install
   ```

5. Copy `.env.example` to `.env.local` and fill in your Supabase project URL and anon/publishable key:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```

6. In Supabase Dashboard → SQL Editor, run `supabase/migrations/001_initial_schema.sql`.
7. In Supabase Authentication → URL Configuration, set the Site URL to `http://localhost:3000` and add `http://localhost:3000/reset-password` to Redirect URLs.
8. Start the development server:

   ```bash
   npm run dev
   ```

9. Open `http://localhost:3000`.

## Supabase setup

- Create a new Supabase project.
- Copy Project URL and anon/publishable key from Project Settings → API.
- Run the migration SQL once. It creates enums, tables, indexes, RLS policies, auth profile bootstrap, booking notification trigger, and Storage buckets.
- Enable email confirmation or disable it for a controlled classroom demo under Authentication → Providers → Email.
- For production, configure SMTP, custom redirect URLs, storage retention, backups, and monitoring.

**Security:** Never put a Supabase service-role key in `NEXT_PUBLIC_*` variables or browser code. This project uses the anon key with RLS. Review all RLS policies before production use.

## Demo catalog vs. live data

`lib/demo-data.ts` contains clearly illustrative musicians and gigs used by the discovery UI so the app is not visually empty on first run. It is not a live database seed and does not create real accounts. Authentication and profile persistence require valid Supabase configuration. The database tables and security policies are provided in the migration. Create real demo accounts through the registration page, then create gig/profile records under those accounts.

## Main routes

| Route | Purpose |
|---|---|
| `/` | Public landing page |
| `/explore-musicians` | Public musician discovery demo |
| `/gigs` | Public gig discovery demo |
| `/register` | Role-based registration |
| `/login` | Login and password reset request |
| `/reset-password` | Password update after email link |
| `/dashboard` | Protected workspace overview |
| `/dashboard/gigs` | Gig discovery workspace |
| `/dashboard/musicians` | Musician discovery workspace |
| `/dashboard/bookings` | Booking records from Supabase |
| `/dashboard/messages` | Message workspace shell |
| `/dashboard/notifications` | Notification center from Supabase |
| `/dashboard/profile` | Edit profile data in Supabase |

## Database model

- `profiles` — identity, email, role.
- `musician_profiles` — artist profile, genres, availability, social links.
- `musician_portfolios` — portfolio media metadata.
- `venue_profiles` — venue identity and preferences.
- `gigs` — event/open-call listings.
- `bookings` — musician applications and booking status.
- `conversations`, `conversation_participants`, `messages` — internal conversation model.
- `notifications` — user notification inbox.

See `supabase/migrations/001_initial_schema.sql` for all keys, indexes, constraints, triggers, and RLS policies.

## Matching logic

The first release is intended to use transparent rule-based matching, not AI/ML. A future matching query can score genre overlap, location match, availability overlap, and performer requirements. Do not represent this as machine learning.

## Testing and validation

Run:

```bash
npm run typecheck
npm run build
```

Manual smoke test:

1. Register one musician account and one venue/EO account.
2. Verify email if confirmation is enabled, then log in.
3. Update profile from `/dashboard/profile`.
4. Inspect the dashboard and public discovery pages.
5. Apply database policies by testing cross-user reads/writes with separate accounts.
6. Create gig rows as an organizer and verify public visibility only while `status='published'`.
7. Verify booking status updates create notifications.

## Current implementation notes

This deliverable is a runnable starter/prototype foundation, not a claim that every production workflow has already been completed or security-audited. Public discovery currently displays illustrative local demo data; booking application creation, full gig CRUD UI, portfolio upload UI, complete conversation creation/participant management, realtime subscriptions, and end-to-end automated tests are follow-on implementation work. Database structures and baseline RLS are included to support those modules. No payment, ticketing, contracts, transportation, equipment rental, or streaming features are included.

## Project structure

```text
app/                 App Router pages and layouts
components/           Reusable UI components
lib/                  Supabase clients, utilities, demo data
types/                TypeScript types
supabase/migrations/  PostgreSQL schema and RLS
supabase/seed.sql     Demo seed guidance
```

## License

Educational project starter. Review image and font licensing before public/commercial deployment.
