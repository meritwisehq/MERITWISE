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
  values (v_order.user_id, v_cv.course_id, v_order.course_version_id, v_order.id, 'purchase', true)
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

  if nullif(trim(p_recipient_email), '') is not null then
    insert into mw_private.mail_outbox (
      event_type, business_key, idempotency_key, recipient_email, payload, status
    )
    values (
      'payment_captured',
      'receipt:' || p_provider_payment_id,
      encode(sha256(convert_to('meritwise:receipt:' || p_provider_payment_id, 'UTF8')), 'hex'),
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
      'queued'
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
