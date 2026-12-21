-- ============================================================================
-- ABC™ 身体结构矫正 · 「体态前后对比档案」增量 SQL（幂等安全，不破坏现有数据）
-- 适用对象：与 ABC 官网 & iOS 配套体态分析 App 共用同一个 Supabase 项目
-- 使用方式：登录 Supabase Dashboard -> SQL Editor -> New query -> 粘贴并点击 Run
-- ============================================================================

-- 1. 创建公开可读的 Storage 存储桶：posture-comparisons
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'posture-comparisons',
  'posture-comparisons',
  true,
  5242880, -- 单图上限 5MB（Web 端与 iOS 端建议上传前压缩至 250KB 左右以节省免费空间）
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- 配置 posture-comparisons 存储桶的读写与删除策略（anon / authenticated 均可读写删）
drop policy if exists "Allow public read posture-comparisons" on storage.objects;
drop policy if exists "Allow anon insert posture-comparisons" on storage.objects;
drop policy if exists "Allow anon update posture-comparisons" on storage.objects;
drop policy if exists "Allow anon delete posture-comparisons" on storage.objects;

create policy "Allow public read posture-comparisons"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'posture-comparisons');

create policy "Allow anon insert posture-comparisons"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'posture-comparisons');

create policy "Allow anon update posture-comparisons"
  on storage.objects for update
  to anon, authenticated
  using (bucket_id = 'posture-comparisons')
  with check (bucket_id = 'posture-comparisons');

create policy "Allow anon delete posture-comparisons"
  on storage.objects for delete
  to anon, authenticated
  using (bucket_id = 'posture-comparisons');

-- 2. 创建体态前后对比记录表：public.posture_comparisons
create table if not exists public.posture_comparisons (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  record_date date not null default current_date,
  view_type text not null default 'lateral' check (view_type in ('lateral', 'anterior', 'posterior')),
  comparison_image_url text not null,
  metrics_json jsonb not null default '{}'::jsonb,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_posture_comparisons_client_date
  on public.posture_comparisons (client_id, record_date desc, created_at desc);

-- 3. 授予权限并开启 Row Level Security (RLS)
grant select, insert, update, delete on table public.posture_comparisons to anon, authenticated;

alter table public.posture_comparisons enable row level security;

drop policy if exists "Allow anon read posture_comparisons" on public.posture_comparisons;
drop policy if exists "Allow anon write posture_comparisons" on public.posture_comparisons;

create policy "Allow anon read posture_comparisons"
  on public.posture_comparisons for select
  to anon, authenticated
  using (true);

create policy "Allow anon write posture_comparisons"
  on public.posture_comparisons for all
  to anon, authenticated
  using (true)
  with check (true);

-- 4. 加入 Supabase Realtime 实时推送（iOS App 上传后，客户网页端无需刷新即可即时看见）
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'posture_comparisons'
  ) then
    alter publication supabase_realtime add table public.posture_comparisons;
  end if;
end $$;
