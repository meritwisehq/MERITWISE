-- Additive, non-destructive migration for MERITWISE Public Pages CMS,
-- AXIOMIS TECHNOLOGIES operator config, Learning Roadmaps, Service Status,
-- and extended Support / Fraud / Grievance Case tracking.
-- Does NOT modify existing course, enrollment, order, or user records.
-- Does NOT auto-publish unapproved legal documents.

-- 1. Public & Legal CMS pages (draft vs approved/published separation)
create table if not exists public.site_pages (
  id uuid primary key default gen_random_uuid(),
  route text not null,
  locale text not null default 'en-IN',
  title text not null,
  lead text not null default '',
  category text,
  sections jsonb not null default '[]'::jsonb,
  actions jsonb not null default '[]'::jsonb,
  seo_title text,
  seo_description text,
  version_number integer not null default 1 check (version_number >= 1),
  review_status text not null default 'review_required'
    check (review_status in ('review_required', 'approved', 'published', 'archived')),
  effective_at timestamptz,
  published_at timestamptz,
  owner_role text,
  content_checksum text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (route, locale)
);

create table if not exists public.site_page_revisions (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.site_pages(id) on delete cascade,
  version_number integer not null,
  snapshot jsonb not null,
  checksum text not null,
  change_summary text,
  created_by uuid references auth.users(id),
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (page_id, version_number)
);

-- 2. Operator / Footer settings (null values stay hidden from public visitors)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

-- 3. Learning Roadmaps (empty until admin creates & publishes valid paths)
create table if not exists public.learning_roadmaps (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  goal text not null default '',
  audience text not null default '',
  prerequisites text not null default '',
  course_refs jsonb not null default '[]'::jsonb,
  branch_type text not null default 'linear'
    check (branch_type in ('linear', 'elective_branch')),
  estimated_hours numeric(6,1),
  editorial_owner text,
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Service Status components & incidents (no fabricated uptime claims)
create table if not exists public.service_components (
  id text primary key,
  name text not null,
  region text,
  capability text not null default '',
  status text not null default 'unknown'
    check (status in ('operational', 'degraded', 'outage', 'maintenance', 'unknown')),
  last_checked_at timestamptz,
  stale_after_seconds integer not null default 600,
  display_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.service_incidents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null default 'incident'
    check (kind in ('incident', 'maintenance')),
  status text not null default 'investigating'
    check (status in ('investigating', 'identified', 'monitoring', 'resolved', 'scheduled', 'completed')),
  affected_components text[] not null default '{}',
  public_message text not null,
  started_at timestamptz not null default now(),
  expected_next_update_at timestamptz,
  resolved_at timestamptz,
  timeline jsonb not null default '[]'::jsonb,
  published boolean not null default false,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Extend public.support_tickets for Contact / Fraud / Grievance workflows
alter table public.support_tickets
  add column if not exists case_type text not null default 'support'
    check (case_type in ('support', 'fraud', 'grievance')),
  add column if not exists requester_name text,
  add column if not exists reply_contact text,
  add column if not exists course_ref text,
  add column if not exists order_ref text,
  add column if not exists channel text,
  add column if not exists incident_at timestamptz,
  add column if not exists suspicious_text text,
  add column if not exists payment_ref_redacted text,
  add column if not exists requested_resolution text,
  add column if not exists access_token_hash text,
  add column if not exists idempotency_key text unique,
  add column if not exists ack_deadline_at timestamptz,
  add column if not exists redress_deadline_at timestamptz,
  add column if not exists acknowledged_at timestamptz;

alter table public.support_tickets drop constraint if exists support_tickets_category_check;
alter table public.support_tickets add constraint support_tickets_category_check
  check (category = any (array[
    'account','media','assessment','payment','correction','privacy',
    'grievance','fraud','copyright',
    'pre-enrolment','sign-in','learning','refund','credential',
    'account-deletion','accessibility','security','other'
  ]));

alter table public.support_tickets drop constraint if exists support_tickets_status_check;
alter table public.support_tickets add constraint support_tickets_status_check
  check (status = any (array[
    'open','in_progress','waiting','resolved','closed',
    'new','acknowledged','in_review','awaiting_information'
  ]));

-- Immutable case timeline separating public replies from private staff notes
create table if not exists public.ticket_events (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  actor_id uuid references auth.users(id),
  actor_role text not null default 'requester'
    check (actor_role in ('requester', 'staff', 'system')),
  visibility text not null default 'public'
    check (visibility in ('public', 'internal')),
  event_type text not null,
  body text not null default '',
  created_at timestamptz not null default now()
);

-- RLS Policies
alter table public.site_pages enable row level security;
alter table public.site_page_revisions enable row level security;
alter table public.site_settings enable row level security;
alter table public.learning_roadmaps enable row level security;
alter table public.service_components enable row level security;
alter table public.service_incidents enable row level security;
alter table public.ticket_events enable row level security;

drop policy if exists site_pages_public_read on public.site_pages;
create policy site_pages_public_read on public.site_pages
  for select to anon, authenticated
  using (review_status = 'published' or public.mw_is_staff());

drop policy if exists site_pages_staff_write on public.site_pages;
create policy site_pages_staff_write on public.site_pages
  for all to authenticated
  using (public.mw_has_role(array['super_admin','admin','editor']))
  with check (public.mw_has_role(array['super_admin','admin','editor']));

drop policy if exists site_page_revisions_staff_read on public.site_page_revisions;
create policy site_page_revisions_staff_read on public.site_page_revisions
  for select to authenticated
  using (public.mw_is_staff());

drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings
  for select to anon, authenticated
  using (is_public = true or public.mw_is_staff());

drop policy if exists site_settings_staff_write on public.site_settings;
create policy site_settings_staff_write on public.site_settings
  for all to authenticated
  using (public.mw_has_role(array['super_admin','admin']))
  with check (public.mw_has_role(array['super_admin','admin']));

drop policy if exists roadmaps_public_read on public.learning_roadmaps;
create policy roadmaps_public_read on public.learning_roadmaps
  for select to anon, authenticated
  using (status = 'published' or public.mw_is_staff());

drop policy if exists roadmaps_staff_write on public.learning_roadmaps;
create policy roadmaps_staff_write on public.learning_roadmaps
  for all to authenticated
  using (public.mw_has_role(array['super_admin','admin','course_manager']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager']));

drop policy if exists service_components_public_read on public.service_components;
create policy service_components_public_read on public.service_components
  for select to anon, authenticated using (true);

drop policy if exists service_incidents_public_read on public.service_incidents;
create policy service_incidents_public_read on public.service_incidents
  for select to anon, authenticated
  using (published = true or public.mw_is_staff());

drop policy if exists ticket_events_owner_read on public.ticket_events;
create policy ticket_events_owner_read on public.ticket_events
  for select to authenticated
  using (
    (visibility = 'public' and exists (
      select 1 from public.support_tickets t
      where t.id = ticket_events.ticket_id and t.user_id = (select auth.uid())
    ))
    or public.mw_has_role(array['super_admin','admin','support'])
  );
