-- demo_sync_01_rollback · annulla demo_sync_01. Le colonne nuove (feedback.areas, orders.trip_no/out_at/done_at, inventory_items.neg_at) restano: contengono dati e non danno fastidio.
begin;
alter function public.bp_guard_due() reset search_path;
alter publication supabase_realtime drop table public.vouchers;
drop policy if exists vl_own on public.voice_log;
create policy vl_staff on public.voice_log for all to authenticated using (public.bp_is_staff()) with check (public.bp_is_staff());
drop function if exists public.bp_door_call(integer), public.bp_door_track(text), public.bp_door_reply(text,text), public.get_online_eta();
drop table if exists public.order_door;
drop trigger if exists trg_zz_bp_trip on public.orders;
drop function if exists public.bp_trip_stamp();
drop index if exists public.orders_trip_no_idx;
drop sequence if exists public.bp_trip_seq;
CREATE OR REPLACE FUNCTION public.sync_order_item_names()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
  if new.item_name is null or new.item_name = '' then
 new.item_name := new.product_name;
 end if;
 if new.menu_item_id is null then
 new.menu_item_id := new.menu_id;
 end if;
 if new.subtotal is null then
 new.subtotal := coalesce(
 new.line_total,
 new.unit_price * new.quantity
 );
 end if;
 return new;
 end;
 $function$;
drop function if exists public.bp_menu_id_of(text,numeric);
CREATE OR REPLACE FUNCTION public.bp_role_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
declare r text := coalesce(public.bp_role(),''); ok text[];
begin
  if r not in ('kitchen','driver') then return new; end if;
  if tg_op = 'INSERT' then raise exception 'ROLE_NO_CREATE' using errcode = '42501'; end if;
  if new.status is distinct from old.status and (new.status = 'Annullato' or old.status = 'Annullato') then raise exception 'ROLE_NO_CANCEL' using errcode = '42501'; end if;
  ok := array['status','payment_method','paid_at','route_driver','route_pos','table_no','notes','updated_at','updated_by_email'];
  if r = 'kitchen' then ok := ok || array['k_done','pz_done','call_no','called_at','call_count','sala_group']; end if;
  if (to_jsonb(new) - ok) is distinct from (to_jsonb(old) - ok) then raise exception 'ROLE_NO_EDIT: solo cassa o responsabile' using errcode = '42501'; end if;
  return new;
end $function$;
CREATE OR REPLACE FUNCTION bp_private.perm_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare ok text[] := array['status','payment_method','paid_at','route_driver','route_pos','table_no','updated_at','updated_by_email','k_done','pz_done','call_no','called_at','call_count','sala_group','online_pending','loy_eur'];
begin
  if new.status is distinct from old.status and (new.status = 'Annullato' or old.status = 'Annullato')
     and public.bp_perm('orders','cancel') is false then raise exception 'PERM_NO_CANCEL' using errcode = '42501'; end if;
  if public.bp_perm('orders','edit') is false and (to_jsonb(new) - ok) is distinct from (to_jsonb(old) - ok) then
    raise exception 'PERM_NO_EDIT' using errcode = '42501'; end if;
  return new;
end $function$;
CREATE OR REPLACE FUNCTION public.bp_push_sub(p_token text, p_endpoint text, p_p256dh text, p_auth text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare oid_ integer;
begin
  if p_token is null or length(p_token) < 12 then return false; end if;
  if coalesce(p_endpoint,'') !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)/'
     or length(p_endpoint) > 1000 or length(coalesce(p_p256dh,'')) not between 20 and 200 or length(coalesce(p_auth,'')) not between 8 and 100 then return false; end if;
  select id into oid_ from orders where track_token = p_token
    and (call_no is not null or notes ~ '\[SALA( [^\]]*)?\]')
    and created_at > now() - interval '18 hours' and coalesce(status,'') not in ('Completato','Annullato') limit 1;
  if oid_ is null then return false; end if;
  delete from bp_cust_push where created_at < now() - interval '1 day';
  if (select count(*) from bp_cust_push where order_id = oid_ and endpoint <> p_endpoint) >= 5 then return false; end if;
  insert into bp_cust_push(order_id, endpoint, p256dh, auth) values (oid_, p_endpoint, p_p256dh, p_auth)
    on conflict (order_id, endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, created_at = now();
  return true;
end $function$;
CREATE OR REPLACE FUNCTION public.bp_vault_perms_set(p_email text, p_perms jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare e text := lower(p_email); old jsonb; k text;
begin
  perform bp_private.need_open();
  if exists(select 1 from bp_private.owner o join auth.users u on u.id = o.user_id where lower(u.email) = e) then
    return jsonb_build_object('ok', false, 'reason', 'owner'); end if;
  if not exists(select 1 from public.staff_profiles where lower(email) = e) then
    return jsonb_build_object('ok', false, 'reason', 'none'); end if;
  p_perms := coalesce(p_perms, '{}'::jsonb);
  if jsonb_typeof(p_perms) <> 'object' then raise exception 'BAD_PERMS'; end if;
  for k in select jsonb_object_keys(p_perms) loop
    if k not in ('orders','cash','staff','menu','purchases','vouchers','complaints','access','customers','settings','totals','past','hist','blind','drafts') then raise exception 'BAD_KEY %', k; end if;
    if p_perms->k->>'edit' = 'true' and k not in ('menu','settings') then p_perms := jsonb_set(p_perms, array[k,'view'], 'true'); end if;
  end loop;
  select perms into old from bp_private.perms where email = e;
  if p_perms = '{}'::jsonb then delete from bp_private.perms where email = e;
  else insert into bp_private.perms(email, perms) values (e, p_perms)
    on conflict (email) do update set perms = excluded.perms, updated_at = now(); end if;
  insert into bp_private.audit(email, session_id, tbl, op, row_key, label, before, after)
  values (lower(auth.jwt()->>'email'), auth.jwt()->>'session_id', 'accounts', 'PERMS', e, e, coalesce(old,'{}'), p_perms);
  return jsonb_build_object('ok', true, 'perms', p_perms);
end $function$;
drop function if exists public.voucher_apply(text,bigint), public.voucher_peek(text,bigint);
drop function if exists bp_private.voucher_calc(text,bigint);
drop trigger if exists trg_zz_stock_void on public.orders;
drop trigger if exists trg_zz_stock_del on public.orders;
drop function if exists bp_private.stock_order_gone();
drop function if exists public.stock_apply(bigint,text,jsonb);
drop function if exists bp_private.stock_move(text,text,jsonb,timestamptz);
drop function if exists public.get_rate_page(text), public.submit_feedback_areas(text,integer,text,jsonb);
drop trigger if exists bp_disc_guard on public.order_items;
drop function if exists bp_private.disc_guard(), bp_private.disc_counts(text,numeric,bigint), bp_private.disc_max();
delete from bp_private.fn_backup where fn = 'bp_vault_perms_set@disclimit';
commit;
notify pgrst, 'reload schema';
