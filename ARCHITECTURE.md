# StageLink — Architecture Notes

## Product boundary

In-scope: role-based accounts, musician and venue profiles, portfolio metadata, musician/gig discovery, filtering, rule-based matching, gig listings, booking requests/status, notifications, internal messaging model, testing and deployment documentation.

Out-of-scope: payment processing, ticket sales, contract/e-signature, transportation, equipment rental, streaming, and audio/video calls.

## Application layers

- Presentation: Next.js App Router, React components, Tailwind design tokens.
- Identity: Supabase Auth; auth metadata captures requested role; database trigger creates a corresponding `profiles` row and starter role profile.
- Data: Supabase Postgres; typed domain contracts under `types/`.
- Authorization: Postgres RLS is the enforcement boundary. Middleware is a UX guard, not a substitute for RLS.
- Media: Supabase Storage buckets for avatars, venue media, and portfolio media.
- Events: Postgres trigger creates booking notifications; Realtime can be enabled later for messages/notifications.

## Role permissions

- Musician: own musician profile and portfolio; read public gigs; create own applications; see/update own booking status within permitted workflow.
- Venue owner / Event organizer: own venue profile and gigs; read applications for owned gigs; accept/reject booking requests.
- All authenticated users: discover public musician and venue profiles; conversation/message access is limited to participants.

## Matching model (planned scoring)

Suggested transparent weighted score for a first functional matching iteration:
- Genre overlap: 40 points.
- Location match: 25 points.
- Availability overlap: 25 points.
- Performer requirement compatibility: 10 points.

Display the matching reasons (e.g. "Genre match", "Same city") with the score. This is rule-based and should not be marketed as AI.

## Project delivery sequence

1. Requirements and data model.
2. UI/UX system and responsive shell.
3. Account, onboarding, role-specific profiles.
4. Musician and venue discovery.
5. Gig listings, matching, booking.
6. Notification and messaging.
7. Functional tests and UAT.
8. Documentation and handover.
