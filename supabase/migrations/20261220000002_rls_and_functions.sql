-- =============================================================================
-- MERITWISE Migration 0002: Row Level Security (RLS) & Hardened SQL Functions
-- =============================================================================

-- Helper: check staff capability without relying on editable user metadata
create or replace function public.mw_is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.staff_roles where user_id = auth.uid()
  );
$$;

create or replace function public.mw_has_role(target_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.staff_roles
    where user_id = auth.uid() and role = any(target_roles)
  );
$$;

-- Enable RLS on ALL exposed public tables and private schema tables (defense in depth)
alter table mw_private.webhook_inbox enable row level security;
alter table mw_private.question_keys enable row level security;
alter table mw_private.mail_outbox enable row level security;
alter table mw_private.audit_events enable row level security;
alter table public.profiles enable row level security;
alter table public.staff_roles enable row level security;
alter table public.user_consents enable row level security;
alter table public.account_deletion_requests enable row level security;
alter table public.categories enable row level security;
alter table public.instructors enable row level security;
alter table public.courses enable row level security;
alter table public.course_versions enable row level security;
alter table public.instructor_courses enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.progress_batches enable row level security;
alter table public.daily_activity enable row level security;
alter table public.bookmarks enable row level security;
alter table public.lesson_notes enable row level security;
alter table public.wishlists enable row level security;
alter table public.course_reviews enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.payments enable row level security;
alter table public.entitlements enable row level security;
alter table public.refunds enable row level security;
alter table public.questions enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.credentials enable row level security;
alter table public.credential_verification_logs enable row level security;
alter table public.support_tickets enable row level security;
alter table public.notifications enable row level security;
alter table public.policy_versions enable row level security;

-- Public catalogue read policies (published content only)
create policy "categories_public_read" on public.categories for select using (true);
create policy "instructors_public_read" on public.instructors for select using (true);
create policy "courses_public_read" on public.courses for select using (status = 'published' or public.mw_is_staff());
create policy "course_versions_public_read" on public.course_versions for select using (status = 'published' or public.mw_is_staff());
create policy "instructor_courses_public_read" on public.instructor_courses for select using (true);
create policy "modules_public_read" on public.modules for select using (
  exists (select 1 from public.course_versions cv where cv.id = course_version_id and (cv.status = 'published' or public.mw_is_staff()))
);
create policy "lessons_public_read" on public.lessons for select using (
  exists (select 1 from public.course_versions cv where cv.id = course_version_id and (cv.status = 'published' or public.mw_is_staff()))
);
create policy "reviews_public_read" on public.course_reviews for select using (status = 'approved' or auth.uid() = user_id or public.mw_is_staff());
create policy "policy_versions_public_read" on public.policy_versions for select using (status = 'approved' or public.mw_is_staff());

-- Profiles: owner reads/updates own safe fields; public only if passport_public
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id or passport_public = true or public.mw_is_staff());
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Staff roles: only super_admin can mutate; user reads own roles
create policy "staff_roles_read_own" on public.staff_roles for select using (auth.uid() = user_id or public.mw_has_role(array['super_admin','admin']));
create policy "staff_roles_super_admin_all" on public.staff_roles for all using (public.mw_has_role(array['super_admin']));

-- User-owned learning data (strict cross-user isolation)
create policy "enrollments_owner_read" on public.enrollments for select using (auth.uid() = user_id or public.mw_is_staff());
create policy "lesson_progress_owner_read" on public.lesson_progress for select using (auth.uid() = user_id or public.mw_is_staff());
create policy "progress_batches_owner_read" on public.progress_batches for select using (auth.uid() = user_id);
create policy "daily_activity_owner_read" on public.daily_activity for select using (auth.uid() = user_id);
create policy "bookmarks_owner_all" on public.bookmarks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notes_owner_all" on public.lesson_notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "wishlists_owner_all" on public.wishlists for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notifications_owner_read" on public.notifications for select using (auth.uid() = user_id);
create policy "notifications_owner_update" on public.notifications for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Commerce & Exam: owner read-only; authoritative mutations happen server-side via service role
create policy "orders_owner_read" on public.orders for select using (auth.uid() = user_id or public.mw_has_role(array['super_admin','admin','finance']));
create policy "payments_owner_read" on public.payments for select using (
  exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  or public.mw_has_role(array['super_admin','admin','finance'])
);
create policy "entitlements_owner_read" on public.entitlements for select using (auth.uid() = user_id or public.mw_is_staff());
create policy "refunds_finance_read" on public.refunds for select using (public.mw_has_role(array['super_admin','admin','finance']));
create policy "coupons_finance_all" on public.coupons for all using (public.mw_has_role(array['super_admin','admin','finance']));
create policy "questions_staff_only" on public.questions for select using (public.mw_has_role(array['super_admin','admin','assessment_manager']));
create policy "attempts_owner_read" on public.assessment_attempts for select using (auth.uid() = user_id or public.mw_has_role(array['super_admin','admin','assessment_manager']));
create policy "credentials_owner_read" on public.credentials for select using (auth.uid() = user_id or public.mw_has_role(array['super_admin','admin','credential_manager']));
create policy "tickets_owner_read" on public.support_tickets for select using (auth.uid() = user_id or public.mw_has_role(array['super_admin','admin','support']));
create policy "tickets_insert_any" on public.support_tickets for insert with check (auth.uid() = user_id or user_id is null);
create policy "consents_owner_read" on public.user_consents for select using (auth.uid() = user_id);
create policy "consents_owner_insert" on public.user_consents for insert with check (auth.uid() = user_id);
create policy "deletion_owner_read" on public.account_deletion_requests for select using (auth.uid() = user_id);
create policy "deletion_owner_insert" on public.account_deletion_requests for insert with check (auth.uid() = user_id);

-- Atomic public credential lookup returning minimal privacy-safe fields ONLY
create or replace function public.mw_verify_credential(code_input text)
returns table (
  status text,
  recipient_name text,
  course_title text,
  classification text,
  issued_at timestamptz,
  public_code text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    c.status,
    case when c.show_name_publicly then c.recipient_name else 'Name hidden by holder' end,
    c.course_title,
    c.classification,
    c.issued_at,
    c.public_code
  from public.credentials c
  where c.public_code = upper(trim(code_input))
    and c.status in ('issued', 'revoked', 'superseded')
  limit 1;
$$;

grant execute on function public.mw_verify_credential(text) to anon, authenticated;

-- Atomic server-only trigger to keep profiles created on Google OAuth sign-up
create or replace function public.mw_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'MERITWISE Learner'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.mw_handle_new_user();

-- Private storage bucket for issued PDF certificates (never public URLs)
insert into storage.buckets (id, name, public)
values ('certificates-private', 'certificates-private', false)
on conflict (id) do nothing;

create policy "certificates_owner_storage_read" on storage.objects
for select using (
  bucket_id = 'certificates-private'
  and (storage.foldername(name))[1] = auth.uid()::text
);
