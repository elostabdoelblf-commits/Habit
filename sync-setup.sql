-- شغّله مرة واحدة في Supabase → SQL Editor
create table if not exists public.hm_vault (
  id text primary key,
  blob text not null,
  updated_at timestamptz not null default now()
);
alter table public.hm_vault enable row level security;
-- قراءة وإضافة وتعديل فقط (من غير حذف)
create policy "hm read"   on public.hm_vault for select to anon using (true);
create policy "hm insert" on public.hm_vault for insert to anon with check (true);
create policy "hm update" on public.hm_vault for update to anon using (true) with check (true);
