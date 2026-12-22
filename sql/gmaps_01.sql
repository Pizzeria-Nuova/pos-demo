-- gmaps_01: get_order_tracking بيرجّع 'gk' (مفتاح خرائط جوجل، مفتاح متصفح مقيّد بالموقع) و'mp' (خريطة الزبون). الرجوع: gmaps_01_rollback.sql
-- بيعدّل الدالة الموجودة من غير ما يغيّر باقيها. لو اتشغّل مرتين ما بيعملش حاجة.
do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.get_order_tracking(text)'::regprocedure);
  if position('''gk''' in d) > 0 then return; end if;
  n := regexp_replace(d, E'\\n( *''driver'', \\()', E'\n ''gk'', (select nullif(s.data->''maps''->>''googleMapsKey'','''') from shop_settings s where s.id=''main''),\n ''mp'', (select nullif(s.data->''maps''->>''customerProvider'','''') from shop_settings s where s.id=''main''),\n\\1');
  if n = d then raise exception 'get_order_tracking: مكان الإضافة مش موجود'; end if;
  execute n;
end
$do$;
