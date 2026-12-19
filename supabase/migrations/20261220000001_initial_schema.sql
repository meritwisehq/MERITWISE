-- =============================================================================
-- MERITWISE Migration 0001: Complete Multi-Domain Relational Schema
-- Covers all 7 domains specified in §15 of MERITWISE_Master_Prompt.md:
-- Identity, Catalogue, Learning, Commerce, Exam, Credential, Operations.
-- Time stored in UTC (timestamptz). Money stored in integer paise (INR).
-- =============================================================================

create extension if not exists "pgcrypto";

-- Dedicated private schema inaccessible to anon/authenticated REST API
create schema if not exists mw_private;
revoke all on schema mw_private from public;

-- -----------------------------------------------------------------------------
-- 1. IDENTITY
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  certificate_name text,
  handle text unique check (handle is null or handle ~ '^[a-z0-9][a-z0-9_-]{2,29}$'),
  college text,
  city text,
  state text,
  daily_goal_minutes integer not null default 30 check (daily_goal_minutes in (15, 30, 60)),
  passport_public boolean not null default false,
  leaderboard_opt_in boolean not null default false,
  suspended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.staff_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in (
    'super_admin','admin','course_manager','editor',
    'assessment_manager','credential_manager','finance',
    'support','marketing','analytics_viewer'
  )),
  granted_by uuid references public.profiles(id),
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table if not exists public.user_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  policy_slug text not null,
  policy_version text not null,
  accepted boolean not null,
  recorded_at timestamptz not null default now()
);

create table if not exists public.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  reason text,
  status text not null default 'pending' check (status in ('pending','processing','completed','cancelled')),
  requested_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- -----------------------------------------------------------------------------
-- 2. CATALOGUE (Immutable course versions preserve earned history)
-- -----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.instructors (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  full_name text not null,
  headline text not null default '',
  bio text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  category_id uuid references public.categories(id),
  title text not null,
  subtitle text not null default '',
  language text not null default 'en-IN',
  level text not null check (level in ('beginner','intermediate','advanced')),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  featured_rank integer,
  published_version_id uuid,
  last_reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.course_versions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete restrict,
  version_number integer not null check (version_number >= 1),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  learning_fee_paise integer not null default 0 check (learning_fee_paise = 0),
  certification_fee_paise integer not null default 29900 check (certification_fee_paise >= 0),
  currency text not null default 'INR' check (currency = 'INR'),
  completion_threshold numeric(4,3) not null default 0.900 check (completion_threshold between 0.500 and 1.000),
  assessment_questions integer not null default 25 check (assessment_questions >= 1),
  assessment_pass_percent numeric(5,2) not null default 70.00 check (assessment_pass_percent between 40 and 100),
  assessment_duration_minutes integer not null default 30 check (assessment_duration_minutes >= 5),
  assessment_cooldown_minutes integer not null default 30 check (assessment_cooldown_minutes >= 0),
  outcomes jsonb not null default '[]'::jsonb,
  prerequisites jsonb not null default '[]'::jsonb,
  skills jsonb not null default '[]'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (course_id, version_number)
);

alter table public.courses
  add constraint courses_published_version_fk
  foreign key (published_version_id) references public.course_versions(id) on delete set null;

create table if not exists public.instructor_courses (
  course_id uuid not null references public.courses(id) on delete cascade,
  instructor_id uuid not null references public.instructors(id) on delete cascade,
  primary key (course_id, instructor_id)
);

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  course_version_id uuid not null references public.course_versions(id) on delete cascade,
  position integer not null check (position >= 1),
  title text not null,
  unique (course_version_id, position)
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  external_id text,
  course_version_id uuid not null references public.course_versions(id) on delete cascade,
  module_id uuid not null references public.modules(id) on delete cascade,
  position integer not null check (position >= 1),
  title text not null,
  kind text not null check (kind in ('video','audio','reading')),
  required boolean not null default true,
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  youtube_video_id text,
  r2_audio_key text,
  notes_drive_file_id text,
  notes_drive_resource_key text,
  slides_drive_file_id text,
  slides_drive_resource_key text,
  equivalent_track text check (equivalent_track is null or equivalent_track in ('audio','video')),
  topic text,
  transcript text,
  summary text not null default '',
  unique (module_id, position)
);

create index if not exists lessons_course_version_idx on public.lessons (course_version_id);

-- -----------------------------------------------------------------------------
-- 3. LEARNING (Progress, Interval Unions, Completions, Daily IST Activity)
-- -----------------------------------------------------------------------------
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete restrict,
  course_version_id uuid not null references public.course_versions(id) on delete restrict,
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  last_lesson_id uuid references public.lessons(id) on delete set null,
  last_activity_at timestamptz not null default now(),
  unique (user_id, course_version_id)
);

create index if not exists enrollments_user_idx on public.enrollments (user_id, last_activity_at desc);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.enrollments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  resume_position_seconds numeric(10,3) not null default 0,
  covered_seconds numeric(10,3) not null default 0,
  covered_ranges jsonb not null default '[]'::jsonb,
  active_study_seconds numeric(10,3) not null default 0,
  coverage_fraction numeric(5,4) not null default 0 check (coverage_fraction between 0 and 1),
  completed_at timestamptz,
  last_session_at timestamptz not null default now(),
  unique (enrollment_id, lesson_id)
);

create table if not exists public.progress_batches (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  seq integer not null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  enrollment_id uuid not null references public.enrollments(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  accepted_seconds numeric(10,3) not null default 0,
  received_at timestamptz not null default now(),
  unique (session_id, seq)
);

create table if not exists public.daily_activity (
  user_id uuid not null references public.profiles(id) on delete cascade,
  activity_day_ist date not null,
  lessons_completed integer not null default 0 check (lessons_completed >= 0),
  assessments_passed integer not null default 0 check (assessments_passed >= 0),
  observed_seconds integer not null default 0 check (observed_seconds >= 0),
  courses_accessed text[] not null default '{}',
  primary key (user_id, activity_day_ist)
);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  timestamp_seconds integer not null default 0 check (timestamp_seconds >= 0),
  label text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.lesson_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  timestamp_seconds integer not null default 0,
  body text not null,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.wishlists (
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, course_id)
);

create table if not exists public.course_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) between 10 and 1000),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, course_id)
);

-- -----------------------------------------------------------------------------
-- 4. COMMERCE (Never cascade-delete financial history)
-- -----------------------------------------------------------------------------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null check (code = upper(code)),
  discount_type text not null check (discount_type in ('fixed','percent')),
  value integer not null check (value > 0),
  max_discount_paise integer check (max_discount_paise is null or max_discount_paise >= 0),
  min_order_paise integer not null default 0 check (min_order_paise >= 0),
  global_limit integer check (global_limit is null or global_limit > 0),
  global_used integer not null default 0 check (global_used >= 0),
  per_user_limit integer check (per_user_limit is null or per_user_limit > 0),
  starts_at timestamptz,
  expires_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  idempotency_key text unique not null,
  user_id uuid not null references public.profiles(id) on delete restrict,
  course_version_id uuid not null references public.course_versions(id) on delete restrict,
  status text not null default 'created' check (status in ('created','pending','captured','failed','refunded','partially_refunded','complimentary')),
  base_amount_paise integer not null check (base_amount_paise >= 0),
  discount_paise integer not null default 0 check (discount_paise >= 0),
  tax_paise integer not null default 0 check (tax_paise >= 0),
  payable_amount_paise integer not null check (payable_amount_paise >= 0),
  currency text not null default 'INR' check (currency = 'INR'),
  coupon_code text,
  razorpay_order_id text unique,
  certificate_name_snapshot text not null,
  policy_snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  provider_payment_id text unique not null,
  status text not null check (status in ('authorized','captured','failed','refunded')),
  amount_paise integer not null check (amount_paise >= 0),
  gateway_fee_paise integer, -- NULL means unknown, distinct from 0
  gateway_fee_tax_paise integer,
  method text,
  captured_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  course_version_id uuid not null references public.course_versions(id) on delete restrict,
  order_id uuid references public.orders(id) on delete restrict,
  source text not null check (source in ('purchase','complimentary','voucher','admin_grant')),
  active boolean not null default true,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz
);

create unique index if not exists entitlements_one_active_idx
  on public.entitlements (user_id, course_version_id) where active = true;

create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete restrict,
  provider_refund_id text unique,
  amount_paise integer not null check (amount_paise > 0),
  reason text not null,
  status text not null default 'pending' check (status in ('pending','processed','failed')),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- Durable webhook inbox inside private schema
create table if not exists mw_private.webhook_inbox (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('razorpay','resend')),
  event_id text not null,
  event_type text not null,
  payload jsonb not null,
  status text not null default 'received' check (status in ('received','processed','ignored','failed')),
  error_message text,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  unique (provider, event_id)
);

-- -----------------------------------------------------------------------------
-- 5. EXAM (Answer keys strictly isolated inside mw_private schema)
-- -----------------------------------------------------------------------------
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  course_version_id uuid not null references public.course_versions(id) on delete restrict,
  lesson_id uuid references public.lessons(id) on delete set null,
  topic text not null,
  difficulty text not null check (difficulty in ('beginner','intermediate','advanced')),
  prompt text not null,
  choices jsonb not null,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists mw_private.question_keys (
  question_id uuid primary key references public.questions(id) on delete cascade,
  correct_id text not null,
  explanation text not null
);

create table if not exists public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  course_version_id uuid not null references public.course_versions(id) on delete restrict,
  status text not null default 'active' check (status in ('active','submitted','expired')),
  question_snapshot jsonb not null,
  answers jsonb not null default '{}'::jsonb,
  flagged jsonb not null default '[]'::jsonb,
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  submitted_at timestamptz,
  score_percent numeric(5,2),
  correct_count integer,
  total_questions integer not null,
  passed boolean,
  classification text,
  topic_breakdown jsonb
);

create unique index if not exists one_active_attempt_idx
  on public.assessment_attempts (user_id, course_version_id) where status = 'active';

-- -----------------------------------------------------------------------------
-- 6. CREDENTIALS
-- -----------------------------------------------------------------------------
create table if not exists public.credentials (
  id uuid primary key default gen_random_uuid(),
  lineage_id uuid not null default gen_random_uuid(),
  public_code text unique not null,
  user_id uuid not null references public.profiles(id) on delete restrict,
  course_version_id uuid not null references public.course_versions(id) on delete restrict,
  attempt_id uuid not null references public.assessment_attempts(id) on delete restrict,
  recipient_name text not null,
  course_title text not null,
  classification text,
  storage_path text,
  status text not null default 'preparing' check (status in ('preparing','issued','superseded','revoked')),
  show_name_publicly boolean not null default true,
  issued_at timestamptz,
  revoked_reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.credential_verification_logs (
  id uuid primary key default gen_random_uuid(),
  public_code text not null,
  result_status text not null,
  verified_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 7. OPERATIONS (Strict 2-email outbox, Tickets, Audit, Analytics)
-- -----------------------------------------------------------------------------
create table if not exists mw_private.mail_outbox (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('payment_captured','certificate_issued')),
  business_key text unique not null,
  idempotency_key text unique not null,
  recipient_email text not null,
  payload jsonb not null,
  status text not null default 'queued' check (status in ('queued','claimed','accepted','delivered','bounced','failed','quarantined')),
  provider_message_id text,
  attempts integer not null default 0,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  user_id uuid references public.profiles(id) on delete set null,
  category text not null check (category in ('account','media','assessment','payment','correction','privacy','grievance','fraud','copyright')),
  subject text not null,
  description text not null,
  status text not null default 'open' check (status in ('open','in_progress','waiting','resolved','closed')),
  priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  due_at timestamptz not null default (now() + interval '48 hours'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists mw_private.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.policy_versions (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  version text not null,
  title text not null,
  status text not null default 'draft' check (status in ('draft','approved','archived')),
  effective_date date,
  content_markdown text not null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (slug, version)
);
