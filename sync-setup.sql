-- شغّله مرة واحدة في Supabase → SQL Editor (آمن لو اتشغّل أكتر من مرة)
create table if not exists public.hm_vault_v2 (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  blob       text   not null check (char_length(blob) <= 5000000),  -- مشفّر AES-GCM من الجهاز، حد أقصى ~5MB
  version    bigint not null default 1,
  device     text   check (char_length(device) <= 64),
  updated_at timestamptz not null default now()
);
alter table public.hm_vault_v2 enable row level security;
alter table public.hm_vault_v2 force  row level security;

-- مفيش وصول لغير المسجّلين نهائيًا، وللمسجّل عمليات الجدول دي بس
revoke all on public.hm_vault_v2 from anon, public;
grant select, insert, update, delete on public.hm_vault_v2 to authenticated;

drop policy if exists "own read"   on public.hm_vault_v2;
drop policy if exists "own insert" on public.hm_vault_v2;
drop policy if exists "own update" on public.hm_vault_v2;
drop policy if exists "own delete" on public.hm_vault_v2;
create policy "own read"   on public.hm_vault_v2 for select to authenticated using ((select auth.uid()) = user_id);
create policy "own insert" on public.hm_vault_v2 for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own update" on public.hm_vault_v2 for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own delete" on public.hm_vault_v2 for delete to authenticated using ((select auth.uid()) = user_id);

-- ========== الجدول القديم (hm_vault) المفتوح للكل ==========
-- الخطوة دي تقفله فورًا من غير ما تمسح بياناته (لو لسه محتاجها انسخها الأول):
-- alter table if exists public.hm_vault enable row level security;
-- revoke all on public.hm_vault from anon, authenticated;
-- وبعد ما تتأكد إن v2 شغّال تمامًا:
-- drop table if exists public.hm_vault;

-- ========== فحص بعد التشغيل (لازم يرجّع true لكل جدول) ==========
-- select relname, relrowsecurity from pg_class where relname in ('hm_vault_v2','hm_vault');
