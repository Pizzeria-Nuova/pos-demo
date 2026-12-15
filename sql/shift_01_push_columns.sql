-- b38.203/208 · «مين شغال النهاردة»: كل جهاز إشعارات يعرف صاحبه ودوره وهل هو شغال دلوقتي.
-- قالب: يتنفّذ على قاعدة الفرع بموافقة صريحة. إضافة أعمدة بس (آمن لو اتنفّذ تاني).
-- RLS: السياسة push_sub_staff الموجودة (bp_is_staff) كفاية. مفيش أسرار هنا.
alter table public.push_subscriptions
  add column if not exists person text,
  add column if not exists role text,
  add column if not exists on_shift boolean not null default false,
  add column if not exists shift_set_at timestamptz;
-- الرجوع: alter table public.push_subscriptions drop column if exists person, drop column if exists role, drop column if exists on_shift, drop column if exists shift_set_at;
