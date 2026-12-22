-- ROLLBACK gmaps_01: بيشيل سطرين 'gk' و'mp' من get_order_tracking
do $do$
declare d text;
begin
  d := pg_get_functiondef('public.get_order_tracking(text)'::regprocedure);
  execute regexp_replace(d, E'\\n *''(gk|mp)'', \\(select[^\\n]*', '', 'g');
end
$do$;
