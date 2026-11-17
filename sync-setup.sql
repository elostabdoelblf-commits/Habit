-- شغّله مرة واحدة في Supabase → SQL Editor
-- جدول جديد آمن: كل مستخدم (بحساب جوجل) يشوف ويعدّل صفه هو بس.
create table if not exists public.hm_vault_v2 (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  blob       text   not null,               -- مشفّر AES-GCM من الجهاز
  version    bigint not null default 1,     -- للكشف عن التعارض
  device     text,
  updated_at timestamptz not null default now()
);
alter table public.hm_vault_v2 enable row level security;

drop policy if exists "own read"   on public.hm_vault_v2;
drop policy if exists "own insert" on public.hm_vault_v2;
drop policy if exists "own update" on public.hm_vault_v2;
drop policy if exists "own delete" on public.hm_vault_v2;
create policy "own read"   on public.hm_vault_v2 for select to authenticated using (auth.uid() = user_id);
create policy "own insert" on public.hm_vault_v2 for insert to authenticated with check (auth.uid() = user_id);
create policy "own update" on public.hm_vault_v2 for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own delete" on public.hm_vault_v2 for delete to authenticated using (auth.uid() = user_id);

-- بعد ما تتأكد إن المزامنة الجديدة شغالة، احذف القديم المفتوح للكل:
-- drop table if exists public.hm_vault;
