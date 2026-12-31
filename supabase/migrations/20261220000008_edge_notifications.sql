-- Additive, non-destructive migration for the MERITWISE Interactive Edge Notification System.
-- Preserves the existing public.notifications table (personal learner inbox).
-- Never triggers automated emails; strictly in-app announcements, course updates & eligible offers.

create table if not exists public.edge_notifications (
  id uuid primary key default gen_random_uuid(),
  internal_name text not null,
  category text not null check (category in ('offer', 'course', 'announcement')),
  title text not null check (char_length(title) <= 60),
  description text not null check (char_length(description) <= 160),
  action_type text not null default 'none' check (action_type in ('none', 'link', 'copy_coupon')),
  action_label text check (action_label is null or char_length(action_label) <= 32),
  action_url text,
  course_id uuid references public.courses(id) on delete set null,
  coupon_id uuid references public.coupons(id) on delete set null,
  audience text not null default 'all' check (
    audience in (
      'all',
      'signed_out',
      'authenticated',
      'no_purchases',
      'enrolled',
      'selected_courses',
      'completed_courses',
      'coupon_eligible'
    )
  ),
  priority integer not null default 10,
  status text not null default 'draft' check (
    status in ('draft', 'scheduled', 'published', 'paused', 'expired', 'archived')
  ),
  starts_at timestamptz,
  expires_at timestamptz,
  version integer not null default 1 check (version >= 1),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create index if not exists idx_edge_notifications_status_window
  on public.edge_notifications (status, category, priority, starts_at, expires_at);

create table if not exists public.edge_notification_audiences (
  id uuid primary key default gen_random_uuid(),
  notification_id uuid not null references public.edge_notifications(id) on delete cascade,
  audience_type text not null check (
    audience_type in (
      'all',
      'signed_out',
      'authenticated',
      'no_purchases',
      'enrolled',
      'selected_courses',
      'completed_courses',
      'coupon_eligible'
    )
  ),
  course_id uuid references public.courses(id) on delete cascade,
  eligibility_rule jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_edge_notif_audiences_notif
  on public.edge_notification_audiences (notification_id);

create table if not exists public.edge_notification_reads (
  id uuid primary key default gen_random_uuid(),
  notification_id uuid not null references public.edge_notifications(id) on delete cascade,
  notification_version integer not null default 1,
  user_id uuid not null references auth.users(id) on delete cascade,
  read_at timestamptz not null default now(),
  dismissed_at timestamptz,
  unique (notification_id, notification_version, user_id)
);

create index if not exists idx_edge_notif_reads_user
  on public.edge_notification_reads (user_id, notification_id);

create table if not exists public.edge_notification_events (
  id uuid primary key default gen_random_uuid(),
  notification_id uuid not null references public.edge_notifications(id) on delete cascade,
  event_type text not null check (event_type in ('impression', 'open', 'click', 'coupon_copy')),
  actor_kind text not null default 'anonymous' check (actor_kind in ('anonymous', 'authenticated')),
  session_bucket text,
  created_at timestamptz not null default now()
);

create index if not exists idx_edge_notif_events_notif_time
  on public.edge_notification_events (notification_id, event_type, created_at desc);

-- Enable Row Level Security on every new table
alter table public.edge_notifications enable row level security;
alter table public.edge_notification_audiences enable row level security;
alter table public.edge_notification_reads enable row level security;
alter table public.edge_notification_events enable row level security;

-- Strictly staff-only management for edge notifications, audiences & analytics events
-- Public/learner personalized feeds are served exclusively via the server-side API route
drop policy if exists edge_notif_staff_all on public.edge_notifications;
create policy edge_notif_staff_all on public.edge_notifications
  for all to authenticated
  using (public.mw_has_role(array['super_admin', 'admin', 'editor']))
  with check (public.mw_has_role(array['super_admin', 'admin', 'editor']));

drop policy if exists edge_notif_aud_staff_all on public.edge_notification_audiences;
create policy edge_notif_aud_staff_all on public.edge_notification_audiences
  for all to authenticated
  using (public.mw_has_role(array['super_admin', 'admin', 'editor']))
  with check (public.mw_has_role(array['super_admin', 'admin', 'editor']));

-- Authenticated learners may only access and upsert their own read/dismiss records
drop policy if exists edge_notif_reads_owner_select on public.edge_notification_reads;
create policy edge_notif_reads_owner_select on public.edge_notification_reads
  for select to authenticated
  using (user_id = (select auth.uid()) or public.mw_has_role(array['super_admin', 'admin']));

drop policy if exists edge_notif_reads_owner_insert on public.edge_notification_reads;
create policy edge_notif_reads_owner_insert on public.edge_notification_reads
  for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists edge_notif_reads_owner_update on public.edge_notification_reads;
create policy edge_notif_reads_owner_update on public.edge_notification_reads
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists edge_notif_events_staff_read on public.edge_notification_events;
create policy edge_notif_events_staff_read on public.edge_notification_events
  for select to authenticated
  using (public.mw_has_role(array['super_admin', 'admin', 'analyst']));
