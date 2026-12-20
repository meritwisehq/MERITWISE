-- =============================================================================
-- MERITWISE Migration 0005: Option B — All-Inclusive Paid Course Model
-- Non-destructive migration preserving all 13 draft courses, 3 schools,
-- 3 categories, existing user records, orders, payments, and certificates.
-- =============================================================================

-- 1. Allow all-inclusive paid pricing on immutable course_versions
alter table public.course_versions drop constraint if exists course_versions_learning_fee_paise_check;
alter table public.course_versions
  add constraint course_versions_learning_fee_paise_check check (learning_fee_paise >= 0);

-- 2. Extend entitlements & enrollments for course-level paid access lifecycle
alter table public.entitlements
  add column if not exists course_id uuid references public.courses(id) on delete restrict,
  add column if not exists expires_at timestamptz;

create index if not exists entitlements_user_course_idx on public.entitlements (user_id, course_id);

alter table public.enrollments
  add column if not exists access_status text not null default 'active'
    check (access_status in ('active','revoked','expired')),
  add column if not exists expires_at timestamptz,
  add column if not exists entitlement_id uuid references public.entitlements(id) on delete set null;

-- 3. Protected media provider columns (never YouTube Unlisted for paid videos)
alter table public.submodules
  add column if not exists stream_provider text
    check (stream_provider is null or stream_provider in ('bunny_stream','cloudflare_stream','r2_private')),
  add column if not exists stream_asset_id text,
  add column if not exists storage_key text;

alter table public.course_resources
  add column if not exists stream_provider text
    check (stream_provider is null or stream_provider in ('bunny_stream','cloudflare_stream','r2_private')),
  add column if not exists stream_asset_id text;

-- 4. Authoritative paid course access helper (active, non-revoked, non-expired entitlement OR staff)
create or replace function public.mw_has_course_access(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    public.mw_is_staff()
    or (
      auth.uid() is not null
      and exists (
        select 1
        from public.entitlements e
        where e.user_id = auth.uid()
          and e.active = true
          and e.revoked_at is null
          and (e.expires_at is null or e.expires_at > now())
          and (
            e.course_id = p_course_id
            or exists (
              select 1 from public.course_versions cv
              where cv.id = e.course_version_id and cv.course_id = p_course_id
            )
          )
      )
    );
$$;

grant execute on function public.mw_has_course_access(uuid) to anon, authenticated;

-- 5. Tighten RLS: private lesson content & media URLs require PAID ACCESS or STAFF
drop policy if exists "submodules_public_read" on public.submodules;
create policy "submodules_entitled_read" on public.submodules
  for select using (public.mw_has_course_access(course_id));

drop policy if exists "course_resources_read" on public.course_resources;
create policy "course_resources_entitled_read" on public.course_resources
  for select using (public.mw_has_course_access(course_id));

drop policy if exists "module_quizzes_public_read" on public.module_quizzes;
create policy "module_quizzes_entitled_read" on public.module_quizzes
  for select using (public.mw_has_course_access(course_id));

drop policy if exists "lessons_public_read" on public.lessons;
create policy "lessons_entitled_read" on public.lessons
  for select using (
    public.mw_is_staff()
    or exists (
      select 1 from public.course_versions cv
      where cv.id = course_version_id and public.mw_has_course_access(cv.course_id)
    )
  );

-- 6. Safe public curriculum OUTLINE projection (ZERO video URLs, PDFs, transcripts, or explanations)
create or replace function public.mw_get_public_course_outline(p_course_slug text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'course_id', c.id,
    'stages', coalesce((
      select jsonb_agg(
        jsonb_build_object('id', cs.id, 'position', cs.position, 'title', cs.title)
        order by cs.position
      )
      from public.course_stages cs
      where cs.course_id = c.id
    ), '[]'::jsonb),
    'modules', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', m.id,
          'stage_id', m.stage_id,
          'position', m.position,
          'title', m.title,
          'submodules', coalesce((
            select jsonb_agg(
              jsonb_build_object(
                'id', s.id,
                'position', s.position,
                'title', s.title,
                'duration_seconds', s.duration_seconds,
                'has_video', (s.stream_asset_id is not null or nullif(trim(s.video_url), '') is not null),
                'has_pdf', (s.storage_key is not null or nullif(trim(s.pdf_url), '') is not null),
                'locked', true
              )
              order by s.position
            )
            from public.submodules s
            where s.module_id = m.id
          ), '[]'::jsonb),
          'quiz_count', (select count(*)::integer from public.module_quizzes q where q.module_id = m.id and q.active = true)
        )
        order by m.position
      )
      from public.modules m
      where m.course_id = c.id
    ), '[]'::jsonb),
    'stats', jsonb_build_object(
      'stages_count', (select count(*)::integer from public.course_stages cs where cs.course_id = c.id),
      'modules_count', (select count(*)::integer from public.modules m where m.course_id = c.id),
      'submodules_count', (select count(*)::integer from public.submodules s where s.course_id = c.id),
      'video_lectures_count', (
        select count(*)::integer from public.submodules s
        where s.course_id = c.id and (s.stream_asset_id is not null or nullif(trim(s.video_url), '') is not null)
      ) + (
        select count(*)::integer from public.course_resources r
        where r.course_id = c.id and r.kind = 'video'
      ),
      'learning_resources_count', (
        select count(*)::integer from public.submodules s
        where s.course_id = c.id and (s.storage_key is not null or nullif(trim(s.pdf_url), '') is not null)
      ) + (
        select count(*)::integer from public.course_resources r
        where r.course_id = c.id and r.kind in ('pdf_textbook','resource','syllabus')
      ),
      'quizzes_count', (select count(*)::integer from public.module_quizzes q where q.course_id = c.id and q.active = true),
      'total_video_duration_seconds', coalesce((select sum(s.duration_seconds)::integer from public.submodules s where s.course_id = c.id), 0)
    )
  )
  from public.courses c
  where c.slug = p_course_slug
    and (c.status in ('published','coming_soon') or public.mw_is_staff())
  limit 1;
$$;

grant execute on function public.mw_get_public_course_outline(text) to anon, authenticated;

-- 7. Immutable course version publish snapshot (protects enrolled students from shifting requirements)
create or replace function public.mw_publish_course_version(p_course_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_course public.courses%rowtype;
  v_next_num integer;
  v_version_id uuid;
begin
  if not public.mw_has_role(array['super_admin','admin','course_manager']) then
    raise exception 'FORBIDDEN: course manager or admin role required';
  end if;

  select * into v_course from public.courses where id = p_course_id;
  if not found then
    raise exception 'NOT_FOUND: course does not exist';
  end if;

  if v_course.selling_price_paise is null or v_course.selling_price_paise < 100 then
    raise exception 'VALIDATION_ERROR: a positive selling price (min ₹1.00 / 100 paise) is required before publishing';
  end if;

  select coalesce(max(version_number), 0) + 1 into v_next_num
  from public.course_versions where course_id = p_course_id;

  insert into public.course_versions (
    course_id, version_number, status,
    learning_fee_paise, certification_fee_paise, currency,
    assessment_pass_percent, outcomes, prerequisites, skills, published_at
  )
  values (
    p_course_id, v_next_num, 'published',
    v_course.selling_price_paise, 0, 'INR',
    coalesce(v_course.min_pass_percent, 70.00),
    v_course.learning_outcomes, v_course.prerequisites, v_course.skills_covered, now()
  )
  returning id into v_version_id;

  update public.course_versions
    set status = 'archived'
    where course_id = p_course_id and id <> v_version_id and status = 'published';

  update public.courses
    set published_version_id = v_version_id,
        status = 'published',
        enrollment_enabled = true,
        last_reviewed_at = now()
    where id = p_course_id;

  return v_version_id;
end;
$$;

revoke all on function public.mw_publish_course_version(uuid) from public, anon;
grant execute on function public.mw_publish_course_version(uuid) to authenticated;

-- 8. Transactional, idempotent paid course fulfillment (service_role only!)
create or replace function public.mw_fulfill_course_purchase(
  p_order_id uuid,
  p_provider_payment_id text,
  p_amount_paise integer,
  p_method text default null,
  p_recipient_email text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public, mw_private
as $$
declare
  v_order public.orders%rowtype;
  v_cv public.course_versions%rowtype;
  v_entitlement_id uuid;
  v_enrollment_id uuid;
  v_existing_payment_id uuid;
  v_course_title text;
  v_course_slug text;
begin
  -- Idempotency check on provider payment ID
  select id into v_existing_payment_id
  from public.payments where provider_payment_id = p_provider_payment_id;
  if v_existing_payment_id is not null then
    return jsonb_build_object('alreadyFulfilled', true, 'paymentId', v_existing_payment_id);
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  if v_order.payable_amount_paise <> p_amount_paise then
    raise exception 'AMOUNT_MISMATCH: expected % paise, received % paise', v_order.payable_amount_paise, p_amount_paise;
  end if;

  select * into v_cv from public.course_versions where id = v_order.course_version_id;
  select title, slug into v_course_title, v_course_slug from public.courses where id = v_cv.course_id;

  insert into public.payments (order_id, provider_payment_id, status, amount_paise, method, captured_at)
  values (v_order.id, p_provider_payment_id, 'captured', p_amount_paise, p_method, now());

  update public.orders set status = 'captured', updated_at = now() where id = v_order.id;

  insert into public.entitlements (user_id, course_id, course_version_id, order_id, source, active)
  values (v_order.user_id, v_cv.course_id, v_order.course_version_id, v_order.id, 'payment', true)
  on conflict do nothing
  returning id into v_entitlement_id;

  if v_entitlement_id is null then
    select id into v_entitlement_id
    from public.entitlements
    where user_id = v_order.user_id and course_version_id = v_order.course_version_id
    limit 1;
  end if;

  insert into public.enrollments (user_id, course_id, course_version_id, access_status, entitlement_id)
  values (v_order.user_id, v_cv.course_id, v_order.course_version_id, 'active', v_entitlement_id)
  on conflict (user_id, course_version_id) do update
    set access_status = 'active', entitlement_id = coalesce(public.enrollments.entitlement_id, excluded.entitlement_id)
  returning id into v_enrollment_id;

  -- Enqueue strictly ONE Email 1 (payment_captured) using durable business_key
  if nullif(trim(p_recipient_email), '') is not null then
    insert into mw_private.mail_outbox (
      event_type, business_key, idempotency_key, recipient_email, payload, status
    )
    values (
      'payment_captured',
      'receipt:' || p_provider_payment_id,
      encode(digest('meritwise:receipt:' || p_provider_payment_id, 'sha256'), 'hex'),
      p_recipient_email,
      jsonb_build_object(
        'providerPaymentId', p_provider_payment_id,
        'orderNumber', v_order.order_number,
        'recipientName', v_order.certificate_name_snapshot,
        'itemTitle', coalesce(v_course_title, 'Course'),
        'courseSlug', coalesce(v_course_slug, ''),
        'amountPaise', p_amount_paise,
        'capturedAtIso', now()::text
      ),
      'pending'
    )
    on conflict (business_key) do nothing;
  end if;

  return jsonb_build_object(
    'alreadyFulfilled', false,
    'entitlementId', v_entitlement_id,
    'enrollmentId', v_enrollment_id
  );
end;
$$;

revoke all on function public.mw_fulfill_course_purchase(uuid, text, integer, text, text) from public, anon, authenticated;

-- 9. Private Cloudflare R2 mirror bucket for protected course files (fallback/admin storage)
insert into storage.buckets (id, name, public)
values ('course-media-private', 'course-media-private', false)
on conflict (id) do nothing;

drop policy if exists "course_media_private_staff_all" on storage.objects;
create policy "course_media_private_staff_all" on storage.objects
  for all to authenticated
  using (
    bucket_id = 'course-media-private'
    and public.mw_has_role(array['super_admin','admin','course_manager','editor'])
  )
  with check (
    bucket_id = 'course-media-private'
    and public.mw_has_role(array['super_admin','admin','course_manager','editor'])
  );
