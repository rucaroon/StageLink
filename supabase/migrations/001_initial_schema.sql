
-- =========================================================
-- STAGELINK INITIAL DATABASE SCHEMA
-- =========================================================

-- 1. EXTENSIONS
create extension if not exists pgcrypto;

-- 2. ENUM TYPES
create type public.user_role as enum (
  'musician',
  'audience',
  'venue_owner',
  'event_organizer'
);

create type public.gig_status as enum (
  'draft',
  'published',
  'closed',
  'completed'
);

create type public.booking_status as enum (
  'pending',
  'accepted',
  'rejected',
  'cancelled',
  'completed'
);

-- 3. USER PROFILES
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  phone_number text,
  role public.user_role not null default 'musician',
  avatar_url text,
  favorite_genres text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. MUSICIAN PROFILES
create table public.musician_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  artist_name text not null default '',
  bio text,
  location text,
  genre text[] not null default '{}',
  experience text,
  social_links jsonb not null default '{}'::jsonb,
  availability jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. MUSICIAN PORTFOLIOS
create table public.musician_portfolios (
  id uuid primary key default gen_random_uuid(),
  musician_id uuid not null references public.musician_profiles(id) on delete cascade,
  media_url text not null,
  media_type text not null check (
    media_type in ('image', 'video', 'audio', 'link')
  ),
  title text,
  description text,
  created_at timestamptz not null default now()
);

-- 6. VENUE PROFILES
create table public.venue_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  venue_name text not null default '',
  description text,
  address text,
  location text,
  capacity integer check (capacity is null or capacity >= 0),
  venue_type text,
  preferred_genres text[] not null default '{}',
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. EVENT ORGANIZER PROFILES
create table public.event_organizer_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  organization_name text not null default '',
  organizer_type text,
  description text,
  location text,
  website_url text,
  contact_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. GIGS / EVENTS
create table public.gigs (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid not null references public.profiles(id) on delete cascade,
  venue_id uuid references public.venue_profiles(id) on delete set null,
  title text not null,
  description text not null,
  poster_url text,
  location text not null,
  event_date date not null,
  start_time time not null,
  end_time time not null,
  genres text[] not null default '{}',
  performer_requirements text,
  application_deadline date not null,
  status public.gig_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint gig_time_valid check (end_time > start_time),
  constraint gig_deadline_valid check (application_deadline <= event_date)
);

-- 9. BOOKINGS / APPLICATIONS
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  gig_id uuid not null references public.gigs(id) on delete cascade,
  musician_id uuid not null references public.musician_profiles(id) on delete cascade,
  organizer_id uuid not null references public.profiles(id) on delete cascade,
  message text,
  status public.booking_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint one_application_per_gig unique (gig_id, musician_id)
);

-- 10. CONVERSATIONS
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. CONVERSATION PARTICIPANTS
create table public.conversation_participants (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (conversation_id, user_id)
);

-- 12. MESSAGES
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (
    length(trim(content)) > 0 and length(content) <= 5000
  ),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 13. NOTIFICATIONS
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null,
  related_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 14. INDEXES
create index gigs_status_date_idx
  on public.gigs(status, event_date);

create index gigs_location_idx
  on public.gigs(location);

create index gigs_genres_idx
  on public.gigs using gin(genres);

create index musician_genres_idx
  on public.musician_profiles using gin(genre);

create index musician_location_idx
  on public.musician_profiles(location);

create index bookings_organizer_idx
  on public.bookings(organizer_id, status);

create index bookings_musician_idx
  on public.bookings(musician_id, status);

create index messages_conversation_created_idx
  on public.messages(conversation_id, created_at desc);

create index notifications_user_read_idx
  on public.notifications(user_id, is_read, created_at desc);

-- 15. HELPER FUNCTIONS
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.profiles
  where id = auth.uid()
$$;

create or replace function public.is_conversation_member(cid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.conversation_participants
    where conversation_id = cid
      and user_id = auth.uid()
  )
$$;

-- 16. AUTOMATIC USER REGISTRATION
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.user_role;
  genres text[];
  favorites text[];
begin
  r := coalesce(
    (new.raw_user_meta_data ->> 'role')::public.user_role,
    'musician'
  );

  select coalesce(
    array_agg(value),
    '{}'::text[]
  )
  into genres
  from jsonb_array_elements_text(
    case
      when jsonb_typeof(new.raw_user_meta_data -> 'music_genres') = 'array'
      then new.raw_user_meta_data -> 'music_genres'
      else '[]'::jsonb
    end
  ) as items(value);

  select coalesce(
    array_agg(value),
    '{}'::text[]
  )
  into favorites
  from jsonb_array_elements_text(
    case
      when jsonb_typeof(new.raw_user_meta_data -> 'favorite_genres') = 'array'
      then new.raw_user_meta_data -> 'favorite_genres'
      else '[]'::jsonb
    end
  ) as items(value);

  insert into public.profiles (
    id,
    full_name,
    email,
    phone_number,
    role,
    favorite_genres
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    new.raw_user_meta_data ->> 'phone_number',
    r,
    favorites
  );

  if r = 'musician' then
    insert into public.musician_profiles (
      user_id,
      artist_name,
      genre
    )
    values (
      new.id,
      coalesce(new.raw_user_meta_data ->> 'full_name', ''),
      genres
    );

  elsif r = 'venue_owner' then
    insert into public.venue_profiles (
      user_id,
      venue_name,
      venue_type
    )
    values (
      new.id,
      coalesce(new.raw_user_meta_data ->> 'full_name', ''),
      new.raw_user_meta_data ->> 'venue_category'
    );

  elsif r = 'event_organizer' then
    insert into public.event_organizer_profiles (
      user_id,
      organization_name,
      organizer_type
    )
    values (
      new.id,
      coalesce(new.raw_user_meta_data ->> 'full_name', ''),
      new.raw_user_meta_data ->> 'organizer_category'
    );
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- 17. AUTOMATIC BOOKING NOTIFICATIONS
create or replace function public.notify_booking_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  gig_title text;
  musician_user_id uuid;
begin
  select title
  into gig_title
  from public.gigs
  where id = new.gig_id;

  select user_id
  into musician_user_id
  from public.musician_profiles
  where id = new.musician_id;

  if tg_op = 'INSERT' then
    insert into public.notifications (
      user_id, title, message, type, related_id
    )
    values (
      new.organizer_id,
      'New booking request',
      'A musician applied to ' || coalesce(gig_title, 'your gig') || '.',
      'booking_request',
      new.id
    );

  elsif new.status is distinct from old.status then
    insert into public.notifications (
      user_id, title, message, type, related_id
    )
    values (
      musician_user_id,
      'Booking status updated',
      'Your application for ' || coalesce(gig_title, 'a gig') ||
      ' is now ' || new.status || '.',
      'booking_status',
      new.id
    );
  end if;

  return new;
end;
$$;

create trigger booking_notification
after insert or update of status on public.bookings
for each row execute procedure public.notify_booking_change();

-- 18. UPDATED_AT TRIGGER
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
before update on public.profiles
for each row execute procedure public.set_updated_at();

create trigger musician_profiles_updated_at
before update on public.musician_profiles
for each row execute procedure public.set_updated_at();

create trigger venue_profiles_updated_at
before update on public.venue_profiles
for each row execute procedure public.set_updated_at();

create trigger organizer_profiles_updated_at
before update on public.event_organizer_profiles
for each row execute procedure public.set_updated_at();

create trigger gigs_updated_at
before update on public.gigs
for each row execute procedure public.set_updated_at();

create trigger bookings_updated_at
before update on public.bookings
for each row execute procedure public.set_updated_at();

create trigger conversations_updated_at
before update on public.conversations
for each row execute procedure public.set_updated_at();

-- 19. ENABLE ROW LEVEL SECURITY
alter table public.profiles enable row level security;
alter table public.musician_profiles enable row level security;
alter table public.musician_portfolios enable row level security;
alter table public.venue_profiles enable row level security;
alter table public.event_organizer_profiles enable row level security;
alter table public.gigs enable row level security;
alter table public.bookings enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;

-- 20. PROFILE POLICIES
create policy "Authenticated users can view profiles"
on public.profiles
for select to authenticated
using (true);

create policy "Users update own profile"
on public.profiles
for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy "Users view own profile"
on public.profiles
for select to authenticated
using (id = auth.uid());

-- 21. MUSICIAN POLICIES
create policy "Musician profiles are discoverable"
on public.musician_profiles
for select to anon, authenticated
using (true);

create policy "Musicians manage own profile"
on public.musician_profiles
for all to authenticated
using (user_id = auth.uid())
with check (
  user_id = auth.uid()
  and public.current_user_role() = 'musician'
);

create policy "Portfolio is public to browse"
on public.musician_portfolios
for select to anon, authenticated
using (true);

create policy "Musicians manage own portfolio"
on public.musician_portfolios
for all to authenticated
using (
  exists (
    select 1
    from public.musician_profiles m
    where m.id = musician_id
      and m.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.musician_profiles m
    where m.id = musician_id
      and m.user_id = auth.uid()
  )
);

-- 22. VENUE POLICIES
create policy "Venue profiles are discoverable"
on public.venue_profiles
for select to anon, authenticated
using (true);

create policy "Owners manage own venue"
on public.venue_profiles
for all to authenticated
using (user_id = auth.uid())
with check (
  user_id = auth.uid()
  and public.current_user_role() = 'venue_owner'
);

-- 23. EVENT ORGANIZER POLICIES
create policy "Organizer profiles are discoverable"
on public.event_organizer_profiles
for select to anon, authenticated
using (true);

create policy "Organizers manage own profile"
on public.event_organizer_profiles
for all to authenticated
using (user_id = auth.uid())
with check (
  user_id = auth.uid()
  and public.current_user_role() = 'event_organizer'
);

-- 24. GIG POLICIES
create policy "Published gigs are public"
on public.gigs
for select to anon, authenticated
using (
  status = 'published'
  or organizer_id = auth.uid()
);

create policy "Organizers create gigs"
on public.gigs
for insert to authenticated
with check (
  organizer_id = auth.uid()
  and public.current_user_role() in ('venue_owner', 'event_organizer')
  and (
    venue_id is null
    or exists (
      select 1
      from public.venue_profiles v
      where v.id = venue_id
        and v.user_id = auth.uid()
    )
    or public.current_user_role() = 'event_organizer'
  )
);

create policy "Organizers update own gigs"
on public.gigs
for update to authenticated
using (
  organizer_id = auth.uid()
  and public.current_user_role() in ('venue_owner', 'event_organizer')
)
with check (
  organizer_id = auth.uid()
  and public.current_user_role() in ('venue_owner', 'event_organizer')
);

create policy "Organizers delete own gigs"
on public.gigs
for delete to authenticated
using (
  organizer_id = auth.uid()
  and public.current_user_role() in ('venue_owner', 'event_organizer')
);

-- 25. BOOKING POLICIES
create policy "Booking visible to parties"
on public.bookings
for select to authenticated
using (
  organizer_id = auth.uid()
  or exists (
    select 1
    from public.musician_profiles m
    where m.id = musician_id
      and m.user_id = auth.uid()
  )
);

create policy "Musicians can apply to open gigs"
on public.bookings
for insert to authenticated
with check (
  exists (
    select 1
    from public.musician_profiles m
    join public.gigs g on g.id = gig_id
    where m.id = musician_id
      and m.user_id = auth.uid()
      and g.organizer_id = organizer_id
      and g.status = 'published'
      and g.application_deadline >= current_date
  )
);

create policy "Booking parties can update"
on public.bookings
for update to authenticated
using (
  organizer_id = auth.uid()
  or exists (
    select 1
    from public.musician_profiles m
    where m.id = musician_id
      and m.user_id = auth.uid()
  )
)
with check (
  organizer_id = auth.uid()
  or exists (
    select 1
    from public.musician_profiles m
    where m.id = musician_id
      and m.user_id = auth.uid()
  )
);

-- 26. CONVERSATION POLICIES
create policy "Conversation participants can view"
on public.conversations
for select to authenticated
using (public.is_conversation_member(id));

create policy "Authenticated users create conversations"
on public.conversations
for insert to authenticated
with check (created_by = auth.uid());

create policy "Conversation creator can add participants"
on public.conversation_participants
for insert to authenticated
with check (
  user_id = auth.uid()
  or exists (
    select 1
    from public.conversations c
    where c.id = conversation_id
      and c.created_by = auth.uid()
  )
);

create policy "Participants visible to participants"
on public.conversation_participants
for select to authenticated
using (public.is_conversation_member(conversation_id));

-- 27. MESSAGE POLICIES
create policy "Participants can read messages"
on public.messages
for select to authenticated
using (public.is_conversation_member(conversation_id));

create policy "Participants can send messages"
on public.messages
for insert to authenticated
with check (
  sender_id = auth.uid()
  and public.is_conversation_member(conversation_id)
);

create policy "Participants can mark messages read"
on public.messages
for update to authenticated
using (public.is_conversation_member(conversation_id))
with check (public.is_conversation_member(conversation_id));

-- 28. NOTIFICATION POLICIES
create policy "Recipients read notifications"
on public.notifications
for select to authenticated
using (user_id = auth.uid());

create policy "Recipients update notifications"
on public.notifications
for update to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- 29. STORAGE BUCKETS
insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values
(
  'avatars',
  'avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
),
(
  'venue-media',
  'venue-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
),
(
  'portfolios',
  'portfolios',
  true,
  20971520,
  array['image/jpeg', 'image/png', 'image/webp', 'video/mp4']
)
on conflict (id) do nothing;

-- 30. STORAGE POLICIES
create policy "Public can view StageLink media"
on storage.objects
for select to anon, authenticated
using (bucket_id in ('avatars', 'venue-media', 'portfolios'));

create policy "Users upload own avatar"
on storage.objects
for insert to authenticated
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users update own avatar"
on storage.objects
for update to authenticated
using (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users upload own venue media"
on storage.objects
for insert to authenticated
with check (
  bucket_id = 'venue-media'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users upload own portfolio media"
on storage.objects
for insert to authenticated
with check (
  bucket_id = 'portfolios'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users update own portfolio media"
on storage.objects
for update to authenticated
using (
  bucket_id = 'portfolios'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'portfolios'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users delete own portfolio media"
on storage.objects
for delete to authenticated
using (
  bucket_id = 'portfolios'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- =========================================================
-- END OF STAGELINK INITIAL SCHEMA
-- =========================================================
