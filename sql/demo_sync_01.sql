-- demo_sync_01 · 25/12/2026 · porta il database template al livello del negozio (b38.524). Nessun dato del negozio.
-- Ritorno: demo_sync_01_rollback.sql
begin;
-- ########## disclimit_01 + 02 ##########
-- حد الخصم اليدوي لكل حساب (HUB_PLAN 2د). الرجوع: disclimit_01_rollback.sql
-- الحد في الخزنة ← صلاحيات الحساب: perms.disc.max باليورو. من غير قيمة = زي النهارده بالظبط (مفيش حد). المالك مالوش حد أبدًا.
-- مش محسوب: كود خصم حقيقي (voucher)، وفرق سعر التطبيقات (Glovo/Deliveroo) على أوردر مدفوع من التطبيق.

create or replace function bp_private.disc_max() returns numeric
language sql stable security definer set search_path = '' as $$
  select case when auth.jwt()->>'email' is null or public.bp_is_owner() then null else
    (select (x.perms->'disc'->>'max')::numeric from bp_private.perms x
      join public.staff_profiles s on lower(s.email) = x.email
      where x.email = lower(auth.jwt()->>'email') limit 1) end
$$;

-- الخصم اليدوي اللي محسوب على الحد
create or replace function bp_private.disc_counts(p_name text, p_tot numeric, p_order bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(p_tot, 0) < 0
    and not (p_name like 'Sconto manuale: Voucher %' and exists(select 1 from public.vouchers v where v.code = upper(trim(substr(p_name, 25)))))
    and not (p_name ~* '^Sconto manuale: Allineato a ' and exists(select 1 from public.orders o where o.id = p_order and o.payment_method ~* 'altro|glovo|deliveroo|just ?eat'))
$$;

create or replace function bp_private.disc_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare m numeric; had numeric := 0; own numeric; tot numeric; ph text;
begin
  -- تعديل أوردر بيمسح السطور ويكتبها تاني: بنفتكر الخصم القديم جوه نفس العملية عشان الكاشير يقدر يعدّل أوردر المدير خصم فيه أكتر
  if tg_op = 'DELETE' then
    if bp_private.disc_counts(old.product_name, old.line_total, old.order_id) then
      begin had := coalesce(nullif(current_setting('bp.disc_' || old.order_id, true), '')::numeric, 0); exception when others then had := 0; end;
      perform set_config('bp.disc_' || old.order_id, (had - old.line_total)::text, true);
    end if;
    return old;
  end if;
  if coalesce(new.line_total, 0) >= 0 then return new; end if;
  m := bp_private.disc_max();
  if m is null or not bp_private.disc_counts(new.product_name, new.line_total, new.order_id) then return new; end if;
  begin had := coalesce(nullif(current_setting('bp.disc_' || new.order_id, true), '')::numeric, 0); exception when others then had := 0; end;
  if tg_op = 'UPDATE' and old.order_id = new.order_id and old.line_total < 0 then had := had - old.line_total; end if;
  select right(regexp_replace(coalesce(o.phone, ''), '\D', '', 'g'), 9) into ph from public.orders o where o.id = new.order_id;
  -- الأوردر ده لوحده: مسموح لو ما زادش عن اللي كان فيه (تعديل من غير زيادة خصم)
  select coalesce(-sum(i.line_total), 0) into own from public.order_items i
   where i.order_id = new.order_id and i.line_total < 0 and i.id is distinct from new.id and bp_private.disc_counts(i.product_name, i.line_total, i.order_id);
  own := own - new.line_total;
  if own <= had + 0.004 then return new; end if;
  -- أوردرات نفس الرقم في آخر 12 ساعة (عشان الحد «لكل زبون»)
  if length(ph) >= 9 then
    select coalesce(-sum(i.line_total), 0) into tot from public.order_items i join public.orders o on o.id = i.order_id
     where i.line_total < 0 and i.order_id <> new.order_id and o.status is distinct from 'Annullato' and o.created_at > now() - interval '12 hours'
       and right(regexp_replace(coalesce(o.phone, ''), '\D', '', 'g'), 9) = ph and bp_private.disc_counts(i.product_name, i.line_total, i.order_id);
  end if;
  if own + coalesce(tot, 0) > m + 0.004 then
    raise exception 'DISC_LIMIT %', m using errcode = '42501', hint = 'Sconto oltre il limite: chiedi al responsabile';
  end if;
  return new;
end $$;

create trigger bp_disc_guard before insert or update or delete on public.order_items for each row execute function bp_private.disc_guard();

-- الخزنة تقبل المفتاح الجديد
do $$
declare d text; n text;
begin
  d := pg_get_functiondef('public.bp_vault_perms_set(text,jsonb)'::regprocedure);
  n := replace(d, '''blind'',''drafts'')', '''blind'',''drafts'',''disc'')');
  if n = d then raise exception 'ما لقيتش قايمة المفاتيح في bp_vault_perms_set'; end if;
  insert into bp_private.fn_backup values ('bp_vault_perms_set@disclimit', d) on conflict do nothing;
  execute n;
end $$;

revoke all on function bp_private.disc_max(), bp_private.disc_counts(text,numeric,bigint), bp_private.disc_guard() from public, anon, authenticated;

-- حد الخصم: العروض التلقائية (Sconto promo) مش محسوبة على حد الكاشير. الرجوع: disclimit_02_rollback.sql
create or replace function bp_private.disc_counts(p_name text, p_tot numeric, p_order bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(p_tot, 0) < 0
    and p_name not ilike 'Sconto promo%'
    and not (p_name like 'Sconto manuale: Voucher %' and exists(select 1 from public.vouchers v where v.code = upper(trim(substr(p_name, 25)))))
    and not (p_name ~* '^Sconto manuale: Allineato a ' and exists(select 1 from public.orders o where o.id = p_order and o.payment_method ~* 'altro|glovo|deliveroo|just ?eat'))
$$;

-- ########## rating_01 ##########
-- rating_01 · تقييم بالأقسام (بيتزا، بطاطس، توصيل…) من صفحة rate.html
-- بيضيف: عمود feedback.areas + دالتين للزبون. ما بيغيّرش ولا دالة موجودة ولا أي تقييم قديم.

alter table public.feedback add column if not exists areas jsonb;

-- الأوردر بتاع اللينك + أوردرات نفس الزبون (نفس الرقم ونفس الاسم الأول) المكتملة آخر 60 يوم، حد أقصى 5.
-- الأوردرات التانية بترجع بعلامة «لينك~رقم» مش بلينكها الأصلي، ومن غير عنوان ولا رقم تليفون ولا مبلغ.
create or replace function public.get_rate_page(p_token text) returns jsonb
language sql stable security definer set search_path to 'public' as $$
with me as (
  select id, phone, lower(split_part(trim(coalesce(customer_name,'')),' ',1)) nm, split_part(trim(coalesce(customer_name,'')),' ',1) fn
  from orders where track_token = p_token and length(coalesce(p_token,'')) >= 12 limit 1
), l as (
  select o.id, o.created_at, o.order_type, true mine from orders o join me on o.id = me.id
  union all
  (select o.id, o.created_at, o.order_type, false from orders o join me on o.id <> me.id
    where length(bp_phone_key(me.phone)) >= 8 and me.nm <> '' and bp_phone_key(o.phone) = bp_phone_key(me.phone)
      and lower(split_part(trim(coalesce(o.customer_name,'')),' ',1)) = me.nm
      and o.status = 'Completato' and o.created_at > now() - interval '60 days'
    order by o.created_at desc limit 4)
)
select case when exists (select 1 from me) then jsonb_build_object('first_name', (select fn from me), 'orders', (
  select jsonb_agg(jsonb_build_object(
    't', case when l.mine then p_token else p_token || '~' || l.id end, 'at', l.created_at, 'type', l.order_type,
    'items', coalesce((select jsonb_agg(jsonb_build_object('name', i.product_name, 'qty', i.quantity, 'size', i.size,
        'cat', (select m.category from menu m where lower(trim(m.name)) = lower(trim(regexp_replace(i.product_name, '\s*\(.*$', ''))) limit 1)) order by i.id)
      from order_items i where i.order_id = l.id), '[]'::jsonb),
    'rating', f.rating, 'comment', f.comment, 'areas', f.areas) order by l.created_at desc)
  from l left join feedback f on f.order_id = l.id)) end
$$;

create or replace function public.submit_feedback_areas(p_token text, p_rating integer, p_comment text, p_areas jsonb) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare base text := split_part(coalesce(p_token,''), '~', 1); oid text := split_part(coalesce(p_token,''), '~', 2); me record; o record; a jsonb := '{}'::jsonb; k text; v jsonb; r numeric; t jsonb;
begin
  if length(base) < 12 then raise exception 'BAD_TOKEN'; end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then raise exception 'BAD_RATING'; end if;
  select id, customer_name, phone into me from orders where track_token = base limit 1;
  if not found then raise exception 'BAD_TOKEN'; end if;
  if oid = '' then o := me;
  else
    if oid !~ '^\d{1,9}$' or length(bp_phone_key(me.phone)) < 8 or trim(coalesce(me.customer_name,'')) = '' then raise exception 'BAD_TOKEN'; end if;
    select id, customer_name, phone into o from orders where id = oid::int and bp_phone_key(phone) = bp_phone_key(me.phone)
      and lower(split_part(trim(coalesce(customer_name,'')),' ',1)) = lower(split_part(trim(me.customer_name),' ',1))
      and status = 'Completato' and created_at > now() - interval '61 days';
    if not found then raise exception 'BAD_TOKEN'; end if;
  end if;
  -- الأقسام المعروفة بس، ودرجة صحيحة بس، وكلام قصير بس
  if jsonb_typeof(p_areas) = 'object' then
    foreach k in array array['pizza','maxi','calzoni','kebab','fritti','dolci','bibite','consegna','servizio','menu','prezzo','nps'] loop
      v := p_areas->k;
      if jsonb_typeof(v) = 'object' and jsonb_typeof(v->'r') = 'number' then
        r := (v->>'r')::numeric;
        if r = trunc(r) and r between (case when k = 'nps' then 0 else 1 end) and (case when k = 'nps' then 10 else 5 end) then
          t := '[]'::jsonb;
          if k <> 'nps' and jsonb_typeof(v->'t') = 'array' then
            select coalesce(jsonb_agg(left(x #>> '{}', 60)), '[]'::jsonb) into t from (select x from jsonb_array_elements(v->'t') x where jsonb_typeof(x) = 'string' limit 8) z;
          end if;
          a := a || jsonb_build_object(k, jsonb_build_object('r', r::int, 't', t));
        end if;
      end if;
    end loop;
  end if;
  insert into feedback (order_id, rating, comment, customer_name, phone, areas)
  values (o.id, p_rating, left(trim(coalesce(p_comment,'')), 500), o.customer_name, o.phone, a)
  on conflict (order_id) do update set rating = excluded.rating, comment = excluded.comment, areas = excluded.areas,
    handled = coalesce(feedback.handled, false) and feedback.rating = excluded.rating and coalesce(feedback.comment,'') = excluded.comment and coalesce(feedback.areas,'{}'::jsonb) = excluded.areas;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.get_rate_page(text) from public;
revoke all on function public.submit_feedback_areas(text,integer,text,jsonb) from public;
grant execute on function public.get_rate_page(text) to anon, authenticated, service_role;
grant execute on function public.submit_feedback_areas(text,integer,text,jsonb) to anon, authenticated, service_role;

-- ########## nucleo_01 (senza dati del negozio) ##########
alter table public.inventory_items add column if not exists neg_at timestamptz;
comment on column public.inventory_items.neg_at is 'il consumo ha superato la giacenza: serve un conteggio (vale se piu'' recente di count_at)';

create or replace function bp_private.stock_move(p_order text, p_sig text, p_items jsonb, p_ts timestamptz)
returns boolean language plpgsql security definer set search_path = '' as $f$
declare u public.stock_usage%rowtype; r record; ts timestamptz;
begin
  perform pg_advisory_xact_lock(hashtextextended('stock:' || p_order, 0));
  select * into u from public.stock_usage where order_id = p_order;
  if u.order_id is null and p_sig = 'void' then return false; end if;
  if u.sig = p_sig then return false; end if;          -- gia' scalato: ripetere non cambia niente
  ts := coalesce(u.order_ts, p_ts);
  for r in select z.inv, sum(z.q) d from (
        select (x->>'inv')::bigint inv,  (x->>'q')::numeric q from jsonb_array_elements(coalesce(u.items, '[]')) x
        union all
        select (x->>'inv')::bigint, -(x->>'q')::numeric from jsonb_array_elements(coalesce(p_items, '[]')) x) z
      group by z.inv having sum(z.q) <> 0 order by z.inv
  loop
    update public.inventory_items i
       set neg_at = case when i.stock + r.d < 0 then now() else i.neg_at end,
           stock = greatest(0, i.stock + r.d), updated_at = now()
     where i.id = r.inv and (i.count_at is null or i.count_at < ts);   -- contato dopo l'ordine: il conteggio vince
  end loop;
  insert into public.stock_usage as s (order_id, sig, items, order_ts, updated_at)
  values (p_order, p_sig, coalesce(p_items, '[]'), ts, now())
  on conflict (order_id) do update set sig = excluded.sig, items = excluded.items, updated_at = now();
  return true;
end $f$;
revoke all on function bp_private.stock_move(text, text, jsonb, timestamptz) from public, anon, authenticated;

create or replace function public.stock_apply(p_order bigint, p_sig text, p_items jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $f$
declare o record; ch boolean;
begin
  if coalesce(public.bp_role(), '') not in ('manager', 'cashier') then raise exception 'NOT_ALLOWED' using errcode = '42501'; end if;
  if length(coalesce(p_sig, '')) not between 2 and 60 or jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) > 120
     or exists (select 1 from jsonb_array_elements(p_items) x where coalesce(x->>'inv', '') !~ '^\d{1,9}$' or coalesce(x->>'q', '') !~ '^\d{1,4}(\.\d{1,6})?$') then
    raise exception 'BAD_ITEMS' using errcode = '22023'; end if;
  select id, created_at, status into o from public.orders where id = p_order;
  if not found then return jsonb_build_object('ok', false, 'error', 'NO_ORDER'); end if;
  if o.status ~* 'annull' then ch := bp_private.stock_move(p_order::text, 'void', '[]', o.created_at);
  else ch := bp_private.stock_move(p_order::text, p_sig, p_items, o.created_at); end if;
  return jsonb_build_object('ok', true, 'changed', ch);
end $f$;
revoke all on function public.stock_apply(bigint, text, jsonb) from public, anon;
grant execute on function public.stock_apply(bigint, text, jsonb) to authenticated;

-- annullato o eliminato: la merce torna da sola, da qualsiasi telefono. Un errore qui non blocca mai l'ordine.
create or replace function bp_private.stock_order_gone() returns trigger language plpgsql security definer set search_path = '' as $f$
begin
  begin perform bp_private.stock_move(old.id::text, 'void', '[]', old.created_at);
  exception when others then raise warning 'stock_order_gone %: %', old.id, sqlerrm; end;
  return null;
end $f$;
drop trigger if exists trg_zz_stock_void on public.orders;
create trigger trg_zz_stock_void after update of status on public.orders for each row
  when (new.status ~* 'annull' and old.status is distinct from new.status) execute function bp_private.stock_order_gone();
drop trigger if exists trg_zz_stock_del on public.orders;
create trigger trg_zz_stock_del after delete on public.orders for each row execute function bp_private.stock_order_gone();

-- ---------- buono: guarda e scala ----------
create or replace function bp_private.voucher_calc(p_code text, p_order bigint, out err text, out v public.vouchers, out amount numeric, out o_total numeric)
language plpgsql security definer set search_path = '' as $f$
declare o record; sub numeric; dis int; r text := coalesce(public.bp_role(), ''); today date := (now() at time zone public.bp_tz())::date; c text;
begin
  if r not in ('manager', 'cashier', 'driver') then raise exception 'NOT_ALLOWED' using errcode = '42501'; end if;
  c := upper(trim(regexp_replace(coalesce(p_code, ''), '^\s*BPV:', '', 'i')));
  select * into v from public.vouchers where code = c;
  if v.id is null then err := 'NOT_FOUND'; return; end if;
  if v.status <> 'active' then err := 'VOID'; return; end if;
  if today < v.valid_from then err := 'NOT_YET'; return; end if;
  if v.valid_until is not null and today > v.valid_until then err := 'EXPIRED'; return; end if;
  if v.uses_count >= v.max_uses then err := 'USED_UP'; return; end if;
  if p_order is null then return; end if;
  select * into o from public.orders where id = p_order;
  if o.id is null or (r = 'driver' and coalesce(o.order_type, '') !~* 'consegna|domicilio') then err := 'NO_ORDER'; return; end if;
  if o.status ~* 'annull' then err := 'ORDER_CANCELLED'; return; end if;
  if r = 'driver' and (o.status = 'Completato' or coalesce(o.notes, '') ~* '\[[^\]]*PAGATO[^\]]*\]') then err := 'PAID'; return; end if;
  if v.source_order_id = o.id then err := 'SAME_ORDER'; return; end if;
  if v.bind_phone and v.phone_key is not null and coalesce(public.bp_phone_key(coalesce(nullif(o.phone, ''), o.customer_phone)), '') <> v.phone_key then err := 'WRONG_PHONE'; return; end if;
  select coalesce(sum(i.line_total) filter (where i.line_total > 0 and coalesce(i.size, '') <> 'Servizio'), 0), count(*) filter (where i.line_total < 0)
    into sub, dis from public.order_items i where i.order_id = o.id;
  if dis > 0 then err := 'HAS_DISCOUNT'; return; end if;
  if sub <= 0 or sub < v.min_order then err := 'MIN_ORDER'; return; end if;
  amount := least(o.total, case v.discount_type when 'amount' then least(v.value, sub) else round(sub * v.value / 100, 2) end); o_total := o.total;
  if amount <= 0 then err := 'AMOUNT'; end if;
end $f$;
revoke all on function bp_private.voucher_calc(text, bigint) from public, anon, authenticated;

create or replace function public.voucher_peek(p_code text, p_order bigint default null)
returns jsonb language plpgsql security definer set search_path = '' as $f$
declare c record; v public.vouchers;
begin
  select * into c from bp_private.voucher_calc(p_code, p_order); v := c.v;
  return jsonb_strip_nulls(jsonb_build_object('ok', c.err is null, 'error', c.err, 'code', v.code, 'type', v.discount_type, 'value', v.value, 'min', v.min_order,
    'left', v.max_uses - v.uses_count, 'until', v.valid_until, 'name', v.customer_name, 'amount', c.amount, 'total', c.o_total, 'new_total', c.o_total - c.amount));
end $f$;

create or replace function public.voucher_apply(p_code text, p_order bigint)
returns jsonb language plpgsql security definer set search_path = '' as $f$
declare c record; v public.vouchers; t numeric;
begin
  perform 1 from public.orders where id = p_order for update;
  perform 1 from public.vouchers where code = upper(trim(regexp_replace(coalesce(p_code, ''), '^\s*BPV:', '', 'i'))) for update;   -- due telefoni insieme: passa uno solo
  select * into c from bp_private.voucher_calc(p_code, p_order); v := c.v;
  if c.err is null and p_order is null then c.err := 'NO_ORDER'; end if;
  if c.err is not null then return jsonb_build_object('ok', false, 'error', c.err); end if;
  insert into public.order_items (order_id, product_name, item_name, size, quantity, unit_price, subtotal, line_total)
  values (p_order, 'Sconto manuale: Voucher ' || v.code, 'Sconto manuale: Voucher ' || v.code, 'Servizio', 1, -c.amount, -c.amount, -c.amount);
  perform set_config('bp.vou', p_order::text, true);
  update public.orders set total = total - c.amount where id = p_order returning total into t;
  perform set_config('bp.vou', '', true);
  insert into public.voucher_redemptions (voucher_id, order_id, amount) values (v.id, p_order, c.amount);
  return jsonb_build_object('ok', true, 'code', v.code, 'amount', c.amount, 'new_total', t, 'left', v.max_uses - v.uses_count - 1);
end $f$;
revoke all on function public.voucher_peek(text, bigint), public.voucher_apply(text, bigint) from public, anon;
grant execute on function public.voucher_peek(text, bigint), public.voucher_apply(text, bigint) to authenticated;

-- l'autista continua a NON poter toccare il totale: l'unica porta e' voucher_apply (bp.vou esiste solo dentro quella funzione)
create or replace function public.bp_role_guard() returns trigger language plpgsql set search_path to 'public' as $f$
declare r text := coalesce(public.bp_role(),''); ok text[];
begin
  if r not in ('kitchen','driver') then return new; end if;
  if tg_op = 'INSERT' then raise exception 'ROLE_NO_CREATE' using errcode = '42501'; end if;
  if new.status is distinct from old.status and (new.status = 'Annullato' or old.status = 'Annullato') then raise exception 'ROLE_NO_CANCEL' using errcode = '42501'; end if;
  ok := array['status','payment_method','paid_at','route_driver','route_pos','table_no','notes','updated_at','updated_by_email'];
  if r = 'kitchen' then ok := ok || array['k_done','pz_done','call_no','called_at','call_count','sala_group']; end if;
  if current_setting('bp.vou', true) = new.id::text then ok := ok || array['total']; end if;
  if (to_jsonb(new) - ok) is distinct from (to_jsonb(old) - ok) then raise exception 'ROLE_NO_EDIT: solo cassa o responsabile' using errcode = '42501'; end if;
  return new;
end $f$;
create or replace function bp_private.perm_guard() returns trigger language plpgsql security definer set search_path to '' as $f$
declare ok text[] := array['status','payment_method','paid_at','route_driver','route_pos','table_no','updated_at','updated_by_email','k_done','pz_done','call_no','called_at','call_count','sala_group','online_pending','loy_eur'];
begin
  if current_setting('bp.vou', true) = new.id::text then ok := ok || array['total']; end if;
  if new.status is distinct from old.status and (new.status = 'Annullato' or old.status = 'Annullato')
     and public.bp_perm('orders','cancel') is false then raise exception 'PERM_NO_CANCEL' using errcode = '42501'; end if;
  if public.bp_perm('orders','edit') is false and (to_jsonb(new) - ok) is distinct from (to_jsonb(old) - ok) then
    raise exception 'PERM_NO_EDIT' using errcode = '42501'; end if;
  return new;
end $f$;

-- ########## menulink_01 ##########
create or replace function public.bp_menu_id_of(p_name text, p_price numeric default null)
returns bigint language sql stable set search_path to 'public' as $f$
  select id from (
    select m.id, 1 as k, length(m.name)::numeric as r, (m.active is true) as a
      from menu m
     where lower(btrim(p_name)) = lower(btrim(m.name))
        or left(lower(btrim(p_name)), length(btrim(m.name)) + 2) = lower(btrim(m.name)) || ' ('
    union all
    -- bibite col nome corto: «Coca» = Coca Lattina, «Coca grande» = Coca Grande 1.5L
    select m.id, 2, (case when lower(m.name) like lower(btrim(split_part(p_name, ' (', 1))) || ' lattina%' then 100 else 0 end) - abs(coalesce(m.price_normal, 0) - coalesce(p_price, 0)), (m.active is true)
      from menu m
     where m.category in ('Bevande', 'Bibite') and length(btrim(split_part(p_name, ' (', 1))) >= 4
       and left(lower(m.name), length(btrim(split_part(p_name, ' (', 1))) + 1) = lower(btrim(split_part(p_name, ' (', 1))) || ' '
  ) x order by k, r desc, a desc, id limit 1
$f$;
revoke all on function public.bp_menu_id_of(text, numeric) from public, anon;
grant execute on function public.bp_menu_id_of(text, numeric) to authenticated, service_role;

create or replace function public.sync_order_item_names() returns trigger language plpgsql as $f$
begin
  if new.item_name is null or new.item_name = '' then new.item_name := new.product_name; end if;
  if new.menu_id is null and coalesce(new.size, '') <> 'Servizio' and coalesce(new.product_name, '') <> '' then
    begin new.menu_id := public.bp_menu_id_of(new.product_name, new.unit_price);
    exception when others then new.menu_id := null; end;
  end if;
  if new.subtotal is null then new.subtotal := coalesce(new.line_total, new.unit_price * new.quantity); end if;
  return new;
end $f$;

-- ########## trip_01 ##########
-- b38.519 · رقم الرحلة ووقت الخروج والتسليم
-- عمودين وقت ورقم رحلة على orders، وtrigger بيملاهم لوحده لما الحالة تتغيّر. مفيش أوردر قديم بيتلمس.

create sequence if not exists public.bp_trip_seq;
alter table public.orders
  add column if not exists trip_no integer,
  add column if not exists out_at timestamptz,
  add column if not exists done_at timestamptz;

create or replace function public.bp_trip_stamp() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare v integer;
begin
  if new.status is distinct from old.status then
    if new.status = 'In consegna' then
      new.out_at := now(); new.done_at := null;
      if coalesce(new.route_driver, '') <> '' then
        perform pg_advisory_xact_lock(hashtext('bp_trip:' || lower(new.route_driver)));
        -- نفس السواق خرج من أقل من 10 دقايق ولسه معاه أوردر = نفس الرحلة
        select o.trip_no into v from orders o
         where lower(o.route_driver) = lower(new.route_driver) and o.status = 'In consegna'
           and o.id <> new.id and o.trip_no is not null and o.out_at > now() - interval '10 minutes'
         order by o.out_at desc limit 1;
        new.trip_no := coalesce(v, nextval('bp_trip_seq')::integer);
      else new.trip_no := null;
      end if;
    elsif old.status = 'In consegna' and new.status = 'Completato' then
      new.done_at := now();
    elsif old.status = 'In consegna' and new.status in ('Nuovo','In preparazione','Pronto') then
      new.trip_no := null; new.out_at := null; new.done_at := null;  -- رجّعناه، ما خرجش
    end if;
  end if;
  return new;
end $$;
revoke all on function public.bp_trip_stamp() from public, anon, authenticated;
drop trigger if exists trg_zz_bp_trip on public.orders;
create trigger trg_zz_bp_trip before update of status on public.orders
  for each row execute function public.bp_trip_stamp();
create index if not exists orders_trip_no_idx on public.orders (trip_no) where trip_no is not null;

-- ########## onlineeta_01 ##########
-- b38.519 · أول ميعاد حقيقي لصفحة الأوردر الأونلاين
-- الكاشير بيكتب الميعاد في bp36_data (مفتاح prt_eta، بالصلاحية الموجودة). الدالة دي بتقرا الوقت بس، ومن غير أي بيانات أوردرات أو زباين.
-- لو الكاشير مقفول أو الميعاد أقدم من 10 دقايق بترجع null والصفحة تشتغل زي دلوقتي.

create or replace function public.get_online_eta() returns json
language sql stable security definer set search_path to 'public' as $$
  select json_build_object('pickup', data->>'pickup', 'delivery', data->>'delivery', 'full', coalesce(data->'full', '[]'::jsonb))
  from public.bp36_data
  where key = 'prt_eta' and updated_at > now() - interval '10 minutes' and updated_at < now() + interval '2 minutes'
  limit 1
$$;
revoke all on function public.get_online_eta() from public;
grant execute on function public.get_online_eta() to anon, authenticated;

-- ########## door_01 (indirizzo e segreto da bp_hooks) ##########
-- b38.522 · «أنا تحت»: السواق ينادي زبون التوصيل، والزبون يرد بدوسة
-- جدول جديد لوحده + 3 دوال + توسيع bp_push_sub للتوصيل. جدول orders ما بيتلمسش.
-- الترتيب: دالة cust-notify الجديدة تتنشر الأول، وبعدها الملف ده.

create table if not exists public.order_door(
  order_id integer primary key references public.orders(id) on delete cascade,
  calls integer not null default 1,
  called_at timestamptz not null default now(),
  by_email text,
  reply text check (reply in ('scendo','due','suona')),
  reply_at timestamptz
);
alter table public.order_door enable row level security;
revoke all on public.order_door from anon, authenticated;
grant select on public.order_door to authenticated;
drop policy if exists od_staff_select on public.order_door;
create policy od_staff_select on public.order_door for select to authenticated
  using ((select public.bp_role()) = any (array['manager','cashier','driver']));

-- السواق (أو الكاشير) ينادي: التوصيل اللي في الطريق بس، مرة كل 10 ثواني، 8 مرات بالكتير
create or replace function public.bp_door_call(p_id integer) returns jsonb
language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare d order_door; s text; u text; sub boolean;
begin
  if coalesce(bp_role(), '') not in ('manager','cashier','driver') then raise exception 'NOT_ALLOWED' using errcode = '42501'; end if;
  if not exists (select 1 from orders where id = p_id and status = 'In consegna' and order_type = 'Consegna') then return jsonb_build_object('ok', false, 'error', 'NOT_OUT'); end if;
  insert into order_door(order_id, by_email) values (p_id, auth.jwt()->>'email')
    on conflict (order_id) do update set calls = order_door.calls + 1, called_at = now(), by_email = excluded.by_email, reply = null, reply_at = null
    where order_door.called_at < now() - interval '10 seconds' and order_door.calls < 8
    returning * into d;
  if d.order_id is null then return jsonb_build_object('ok', false, 'error', 'WAIT'); end if;
  sub := exists (select 1 from bp_cust_push where order_id = p_id);
  if sub then
    begin
      select value into u from bp_hooks where key = 'cust_notify_url';
      select value into s from bp_hooks where key = 'notify_secret';
      if coalesce(u,'') = '' or coalesce(s,'') = '' then raise exception 'NO_HOOK'; end if;
      perform net.http_post(url := u,
        headers := jsonb_build_object('Content-Type','application/json','x-webhook-secret', s),
        body := jsonb_build_object('id', p_id, 'kind', 'door'));
    exception when others then null; -- الإشعار عمره ما يوقف النداء
    end;
  end if;
  return jsonb_build_object('ok', true, 'calls', d.calls, 'called_at', d.called_at, 'push', sub);
end $$;

-- صفحة الزبون: بكود التتبّع بتاع أوردره بس
create or replace function public.bp_door_track(p_token text) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object('calls', d.calls, 'ago', greatest(0, extract(epoch from now() - d.called_at))::int, 'reply', d.reply)
  from orders o join order_door d on d.order_id = o.id
  where o.track_token = p_token and length(p_token) >= 12 and o.status = 'In consegna' limit 1
$$;

create or replace function public.bp_door_reply(p_token text, p_reply text) returns boolean
language plpgsql security definer set search_path to 'public' as $$
begin
  if p_token is null or length(p_token) < 12 or coalesce(p_reply, '') not in ('scendo','due','suona') then return false; end if;
  update order_door d set reply = p_reply, reply_at = now() from orders o
   where o.id = d.order_id and o.track_token = p_token and o.status = 'In consegna' and d.called_at > now() - interval '30 minutes';
  return found;
end $$;

-- زي الموجودة بالظبط، وزاد عليها شرط واحد: أوردر التوصيل كمان
create or replace function public.bp_push_sub(p_token text, p_endpoint text, p_p256dh text, p_auth text) returns boolean
language plpgsql security definer set search_path to 'public' as $$
declare oid_ integer;
begin
  if p_token is null or length(p_token) < 12 then return false; end if;
  if coalesce(p_endpoint,'') !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/'
     or length(p_endpoint) > 1000 or length(coalesce(p_p256dh,'')) not between 20 and 200 or length(coalesce(p_auth,'')) not between 8 and 100 then return false; end if;
  select id into oid_ from orders where track_token = p_token
    and (call_no is not null or notes ~ '\[SALA( [^\]]*)?\]' or order_type = 'Consegna')
    and created_at > now() - interval '18 hours' and coalesce(status,'') not in ('Completato','Annullato') limit 1;
  if oid_ is null then return false; end if;
  delete from bp_cust_push where created_at < now() - interval '1 day';
  if (select count(*) from bp_cust_push where order_id = oid_ and endpoint <> p_endpoint) >= 5 then return false; end if;
  insert into bp_cust_push(order_id, endpoint, p256dh, auth) values (oid_, p_endpoint, p_p256dh, p_auth)
    on conflict (order_id, endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, created_at = now();
  return true;
end $$;

revoke all on function public.bp_door_call(integer), public.bp_door_track(text), public.bp_door_reply(text, text) from public, anon, authenticated;
grant execute on function public.bp_door_call(integer) to authenticated;
grant execute on function public.bp_door_track(text), public.bp_door_reply(text, text) to anon, authenticated;

-- ########## voicelog_lock_01 ##########
-- b38.521 · سجل الصوت: المالك يشوف الكل، وكل موظف يشوف سطوره بس (زي الصور والمكالمات)
-- صلاحيات بس. مفيش سطر بيتعدّل أو يتمسح. user_email = «البريد · الدور» زي ما البرنامج بيكتبه.

drop policy if exists vl_staff on public.voice_log;
drop policy if exists vl_own on public.voice_log;
create policy vl_own on public.voice_log for all to authenticated
  using ((select public.bp_role()) = any (array['manager','cashier'])
    and ((select public.bp_is_owner()) or lower(split_part(coalesce(user_email, ''), ' ', 1)) = lower((select auth.jwt()->>'email'))))
  with check ((select public.bp_role()) = any (array['manager','cashier'])
    and ((select public.bp_is_owner()) or lower(split_part(coalesce(user_email, ''), ' ', 1)) = lower((select auth.jwt()->>'email'))));

-- ########## realtime buoni ##########
do $$ begin if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='vouchers') then alter publication supabase_realtime add table public.vouchers; end if; end $$;

-- ########## voucher_apply gira con search_path vuoto: bp_guard_due deve avere il suo ##########
alter function public.bp_guard_due() set search_path to 'public';
commit;
notify pgrst, 'reload schema';
