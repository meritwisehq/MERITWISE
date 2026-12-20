-- =============================================================================
-- MERITWISE Migration 0003: Schools, Dynamic Course Catalogue & Curriculum Tree
-- Non-destructive extension preserving all existing enrollments, payments,
-- assessments, credentials, and RLS policies.
-- =============================================================================

-- Generic updated_at trigger helper
create or replace function public.mw_touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. SCHOOLS
-- -----------------------------------------------------------------------------
create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  display_category text not null,
  description text not null default '',
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists schools_touch_updated_at on public.schools;
create trigger schools_touch_updated_at
  before update on public.schools
  for each row execute function public.mw_touch_updated_at();

-- Extend categories to link cleanly to schools
alter table public.categories
  add column if not exists school_id uuid references public.schools(id) on delete set null,
  add column if not exists active boolean not null default true,
  add column if not exists updated_at timestamptz not null default now();

create index if not exists categories_school_idx on public.categories (school_id);

drop trigger if exists categories_touch_updated_at on public.categories;
create trigger categories_touch_updated_at
  before update on public.categories
  for each row execute function public.mw_touch_updated_at();

-- -----------------------------------------------------------------------------
-- 2. EXTEND COURSES (dynamic, nullable where unconfigured; unconfigured != free)
-- -----------------------------------------------------------------------------
alter table public.courses
  add column if not exists course_code text unique,
  add column if not exists school_id uuid references public.schools(id) on delete set null,
  add column if not exists tagline text,
  add column if not exists short_description text,
  add column if not exists detailed_overview text,
  add column if not exists learning_format text not null default 'self_paced',
  add column if not exists difficulty_label text not null default 'Beginner to Advanced',
  add column if not exists thumbnail_url text,
  add column if not exists banner_url text,
  add column if not exists promo_video_url text,
  add column if not exists syllabus_pdf_url text,
  add column if not exists instructor_name text,
  add column if not exists instructor_headline text,
  add column if not exists instructor_bio text,
  add column if not exists display_order integer not null default 0,
  add column if not exists enrollment_enabled boolean not null default false,
  add column if not exists is_featured boolean not null default false,
  add column if not exists is_bestseller boolean not null default false,
  add column if not exists is_new boolean not null default false,

  -- Commercial fields (nullable so unconfigured price is NEVER treated as free)
  add column if not exists original_price_paise integer check (original_price_paise is null or original_price_paise >= 0),
  add column if not exists selling_price_paise integer check (selling_price_paise is null or selling_price_paise >= 0),
  add column if not exists discount_percent numeric(5,2) check (discount_percent is null or discount_percent between 0 and 100),
  add column if not exists coupon_eligible boolean not null default false,
  add column if not exists currency text not null default 'INR' check (currency = 'INR'),
  add column if not exists access_validity text,
  add column if not exists total_duration_seconds integer check (total_duration_seconds is null or total_duration_seconds >= 0),

  -- Certification fields (nullable until configured by admin)
  add column if not exists certificate_eligible boolean not null default false,
  add column if not exists certificate_title text,
  add column if not exists certificate_template text,
  add column if not exists min_pass_percent numeric(5,2) check (min_pass_percent is null or min_pass_percent between 0 and 100),
  add column if not exists completion_criteria text,

  -- Academic JSON metadata
  add column if not exists learning_objectives jsonb not null default '[]'::jsonb,
  add column if not exists learning_outcomes jsonb not null default '[]'::jsonb,
  add column if not exists skills_covered jsonb not null default '[]'::jsonb,
  add column if not exists prerequisites jsonb not null default '[]'::jsonb,
  add column if not exists target_audience jsonb not null default '[]'::jsonb,
  add column if not exists career_opportunities jsonb not null default '[]'::jsonb,
  add column if not exists tools_technologies jsonb not null default '[]'::jsonb,
  add column if not exists faqs jsonb not null default '[]'::jsonb,

  -- SEO fields
  add column if not exists meta_title text,
  add column if not exists meta_description text,
  add column if not exists og_title text,
  add column if not exists og_description text,
  add column if not exists og_image_url text,
  add column if not exists structured_data jsonb;

-- Widen courses.status to support coming_soon
alter table public.courses drop constraint if exists courses_status_check;
alter table public.courses
  add constraint courses_status_check
  check (status in ('draft','published','coming_soon','archived'));

-- Widen courses.level to support beginner_to_advanced
alter table public.courses drop constraint if exists courses_level_check;
alter table public.courses
  add constraint courses_level_check
  check (level in ('beginner','intermediate','advanced','beginner_to_advanced'));

create index if not exists courses_school_idx on public.courses (school_id);
create index if not exists courses_status_order_idx on public.courses (status, display_order, created_at);

drop trigger if exists courses_touch_updated_at on public.courses;
create trigger courses_touch_updated_at
  before update on public.courses
  for each row execute function public.mw_touch_updated_at();

-- -----------------------------------------------------------------------------
-- 3. DYNAMIC CURRICULUM ARCHITECTURE (unlimited — NO hardcoded 6/24/3/72 limits)
-- Course -> Learning Stages -> Modules -> Submodules -> Videos/PDFs/Resources
--                                     -> Module Quiz
-- -----------------------------------------------------------------------------
create table if not exists public.course_stages (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  course_version_id uuid references public.course_versions(id) on delete set null,
  position integer not null check (position >= 1),
  title text not null,
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (course_id, position)
);

create index if not exists course_stages_course_idx on public.course_stages (course_id);

drop trigger if exists course_stages_touch_updated_at on public.course_stages;
create trigger course_stages_touch_updated_at
  before update on public.course_stages
  for each row execute function public.mw_touch_updated_at();

-- Extend modules cleanly so drafts can attach directly to course + optional stage
alter table public.modules
  add column if not exists course_id uuid references public.courses(id) on delete cascade,
  add column if not exists stage_id uuid references public.course_stages(id) on delete set null,
  add column if not exists description text not null default '',
  alter column course_version_id drop not null;

create index if not exists modules_course_idx on public.modules (course_id);
create index if not exists modules_stage_idx on public.modules (stage_id);

create table if not exists public.submodules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  module_id uuid not null references public.modules(id) on delete cascade,
  position integer not null check (position >= 1),
  title text not null,
  description text not null default '',
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  video_url text,
  pdf_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (module_id, position)
);

create index if not exists submodules_course_idx on public.submodules (course_id);
create index if not exists submodules_module_idx on public.submodules (module_id);

drop trigger if exists submodules_touch_updated_at on public.submodules;
create trigger submodules_touch_updated_at
  before update on public.submodules
  for each row execute function public.mw_touch_updated_at();

create table if not exists public.module_quizzes (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  module_id uuid not null references public.modules(id) on delete cascade,
  title text not null,
  description text not null default '',
  passing_percent numeric(5,2) check (passing_percent is null or passing_percent between 0 and 100),
  question_count integer not null default 0 check (question_count >= 0),
  duration_minutes integer check (duration_minutes is null or duration_minutes >= 1),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists module_quizzes_course_idx on public.module_quizzes (course_id);
create index if not exists module_quizzes_module_idx on public.module_quizzes (module_id);

create table if not exists public.course_resources (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  submodule_id uuid references public.submodules(id) on delete cascade,
  kind text not null check (kind in ('video','pdf_textbook','resource','syllabus')),
  title text not null,
  url text,
  storage_key text,
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  position integer not null default 1 check (position >= 1),
  is_premium boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists course_resources_course_idx on public.course_resources (course_id);
create index if not exists course_resources_submodule_idx on public.course_resources (submodule_id);

-- Dynamic calculated curriculum counts view (security_invoker preserves RLS!)
create or replace view public.course_curriculum_stats
with (security_invoker = true) as
select
  c.id as course_id,
  (select count(*)::integer from public.course_stages cs where cs.course_id = c.id) as stages_count,
  (select count(*)::integer from public.modules m where m.course_id = c.id) as modules_count,
  (select count(*)::integer from public.submodules s where s.course_id = c.id) as submodules_count,
  (
    select count(*)::integer
    from public.course_resources r
    where r.course_id = c.id and r.kind = 'video'
  ) + (
    select count(*)::integer
    from public.submodules s
    where s.course_id = c.id and nullif(trim(s.video_url), '') is not null
  ) as video_lectures_count,
  (
    select count(*)::integer
    from public.course_resources r
    where r.course_id = c.id and r.kind in ('pdf_textbook','resource','syllabus')
  ) + (
    select count(*)::integer
    from public.submodules s
    where s.course_id = c.id and nullif(trim(s.pdf_url), '') is not null
  ) as learning_resources_count,
  (select count(*)::integer from public.module_quizzes q where q.course_id = c.id and q.active = true) as quizzes_count,
  coalesce((select sum(s.duration_seconds)::integer from public.submodules s where s.course_id = c.id), 0)
    + coalesce((select sum(r.duration_seconds)::integer from public.course_resources r where r.course_id = c.id and r.kind = 'video'), 0)
    as total_video_duration_seconds
from public.courses c;

grant select on public.course_curriculum_stats to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 4. RLS & STAFF WRITE POLICIES
-- -----------------------------------------------------------------------------
alter table public.schools enable row level security;
alter table public.course_stages enable row level security;
alter table public.submodules enable row level security;
alter table public.module_quizzes enable row level security;
alter table public.course_resources enable row level security;

-- Public read policies (draft/archived remain strictly hidden from public)
drop policy if exists "schools_public_read" on public.schools;
create policy "schools_public_read" on public.schools
  for select using (active = true or public.mw_is_staff());

drop policy if exists "courses_public_read" on public.courses;
create policy "courses_public_read" on public.courses
  for select using (status in ('published','coming_soon') or public.mw_is_staff());

drop policy if exists "modules_public_read" on public.modules;
create policy "modules_public_read" on public.modules
  for select using (
    public.mw_is_staff()
    or exists (
      select 1 from public.courses c
      where c.id = course_id and c.status = 'published'
    )
    or exists (
      select 1 from public.course_versions cv
      where cv.id = course_version_id and cv.status = 'published'
    )
  );

drop policy if exists "course_stages_public_read" on public.course_stages;
create policy "course_stages_public_read" on public.course_stages
  for select using (
    public.mw_is_staff()
    or exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
  );

drop policy if exists "submodules_public_read" on public.submodules;
create policy "submodules_public_read" on public.submodules
  for select using (
    public.mw_is_staff()
    or exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
  );

drop policy if exists "module_quizzes_public_read" on public.module_quizzes;
create policy "module_quizzes_public_read" on public.module_quizzes
  for select using (
    public.mw_is_staff()
    or exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
  );

-- Protect premium learning resources: public only sees non-premium or enrolled/staff
drop policy if exists "course_resources_read" on public.course_resources;
create policy "course_resources_read" on public.course_resources
  for select using (
    public.mw_is_staff()
    or (
      exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
      and (
        is_premium = false
        or exists (
          select 1 from public.enrollments e
          where e.course_id = course_resources.course_id and e.user_id = auth.uid()
        )
      )
    )
  );

-- Staff write policies (enforced server-side via public.staff_roles)
drop policy if exists "schools_staff_write" on public.schools;
create policy "schools_staff_write" on public.schools
  for all using (public.mw_has_role(array['super_admin','admin','course_manager']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager']));

drop policy if exists "categories_staff_write" on public.categories;
create policy "categories_staff_write" on public.categories
  for all using (public.mw_has_role(array['super_admin','admin','course_manager']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager']));

drop policy if exists "courses_staff_write" on public.courses;
create policy "courses_staff_write" on public.courses
  for all using (public.mw_has_role(array['super_admin','admin','course_manager','editor']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager','editor']));

drop policy if exists "course_stages_staff_write" on public.course_stages;
create policy "course_stages_staff_write" on public.course_stages
  for all using (public.mw_has_role(array['super_admin','admin','course_manager','editor']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager','editor']));

drop policy if exists "modules_staff_write" on public.modules;
create policy "modules_staff_write" on public.modules
  for all using (public.mw_has_role(array['super_admin','admin','course_manager','editor']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager','editor']));

drop policy if exists "submodules_staff_write" on public.submodules;
create policy "submodules_staff_write" on public.submodules
  for all using (public.mw_has_role(array['super_admin','admin','course_manager','editor']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager','editor']));

drop policy if exists "module_quizzes_staff_write" on public.module_quizzes;
create policy "module_quizzes_staff_write" on public.module_quizzes
  for all using (public.mw_has_role(array['super_admin','admin','course_manager','assessment_manager']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager','assessment_manager']));

drop policy if exists "course_resources_staff_write" on public.course_resources;
create policy "course_resources_staff_write" on public.course_resources
  for all using (public.mw_has_role(array['super_admin','admin','course_manager','editor']))
  with check (public.mw_has_role(array['super_admin','admin','course_manager','editor']));

-- Secure audit logging RPC callable strictly by verified staff
create or replace function public.mw_log_admin_audit(
  p_action text,
  p_entity_type text,
  p_entity_id text,
  p_metadata jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public, mw_private
as $$
begin
  if not public.mw_is_staff() then
    raise exception 'FORBIDDEN: staff role required';
  end if;
  insert into mw_private.audit_events (actor_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), p_action, p_entity_type, p_entity_id, coalesce(p_metadata, '{}'::jsonb));
end;
$$;

revoke all on function public.mw_log_admin_audit(text, text, text, jsonb) from public, anon;
grant execute on function public.mw_log_admin_audit(text, text, text, jsonb) to authenticated;

-- Public storage bucket for course thumbnails, banners & syllabus PDFs (staff write only)
insert into storage.buckets (id, name, public)
values ('course-assets-public', 'course-assets-public', true)
on conflict (id) do nothing;

drop policy if exists "course_assets_public_read" on storage.objects;
create policy "course_assets_public_read" on storage.objects
  for select using (bucket_id = 'course-assets-public');

drop policy if exists "course_assets_staff_insert" on storage.objects;
create policy "course_assets_staff_insert" on storage.objects
  for insert with check (
    bucket_id = 'course-assets-public'
    and public.mw_has_role(array['super_admin','admin','course_manager','editor'])
  );

drop policy if exists "course_assets_staff_update" on storage.objects;
create policy "course_assets_staff_update" on storage.objects
  for update using (
    bucket_id = 'course-assets-public'
    and public.mw_has_role(array['super_admin','admin','course_manager','editor'])
  );

drop policy if exists "course_assets_staff_delete" on storage.objects;
create policy "course_assets_staff_delete" on storage.objects
  for delete using (
    bucket_id = 'course-assets-public'
    and public.mw_has_role(array['super_admin','admin','course_manager'])
  );
