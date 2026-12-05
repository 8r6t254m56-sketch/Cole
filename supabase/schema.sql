-- ============================================================================
-- ABC™ 身体结构矫正康复工作室 · Supabase 建表与升级 SQL（含身体崩塌侧追踪）
-- 使用方式：登录 Supabase Dashboard -> SQL Editor -> New query -> 全选粘贴并点击 Run
-- ============================================================================

-- 1. 启用 UUID 扩展
create extension if not exists "pgcrypto";

-- 2. 客户档案表 (clients)
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  phone_last4 text not null,
  total_visits integer not null default 0,
  remaining_sessions integer not null default 0,
  total_spent numeric(12, 2) not null default 0,
  currency text not null default 'CNY' check (currency in ('CNY', 'HKD')),
  initial_breakdown_side text check (initial_breakdown_side in ('left', 'right')),
  current_breakdown_side text check (current_breakdown_side in ('left', 'right')),
  notes text default '',
  last_visit_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 兼容老表无损升级：补充首次崩塌侧、当前最新崩塌侧与币种字段
alter table public.clients
  add column if not exists currency text not null default 'CNY' check (currency in ('CNY', 'HKD')),
  add column if not exists initial_breakdown_side text check (initial_breakdown_side in ('left', 'right')),
  add column if not exists current_breakdown_side text check (current_breakdown_side in ('left', 'right'));

create index if not exists idx_clients_phone_last4 on public.clients (phone_last4);
create index if not exists idx_clients_updated_at on public.clients (updated_at desc);

-- 3. 到访与消费明细表 (visit_records)
create table if not exists public.visit_records (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  visit_date date not null default current_date,
  action_type text not null check (action_type in ('deduct', 'recharge', 'single')),
  sessions_delta integer not null default 0,
  amount numeric(12, 2) not null default 0,
  currency text not null default 'CNY' check (currency in ('CNY', 'HKD')),
  breakdown_side text check (breakdown_side in ('left', 'right')),
  notes text default '',
  created_at timestamptz not null default now()
);

-- 兼容老表无损升级：补充单次到访身体崩塌侧与币种字段
alter table public.visit_records
  add column if not exists currency text not null default 'CNY' check (currency in ('CNY', 'HKD')),
  add column if not exists breakdown_side text check (breakdown_side in ('left', 'right'));

create index if not exists idx_visit_records_client_date
  on public.visit_records (client_id, visit_date desc, created_at desc);

-- 4. 授予 anon 角色完整增删改查权限，并开启 Row Level Security (RLS)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.clients to anon, authenticated;
grant select, insert, update, delete on table public.visit_records to anon, authenticated;

alter table public.clients enable row level security;
alter table public.visit_records enable row level security;

drop policy if exists "Allow anon read clients" on public.clients;
drop policy if exists "Allow anon write clients" on public.clients;
drop policy if exists "Allow anon read visit_records" on public.visit_records;
drop policy if exists "Allow anon write visit_records" on public.visit_records;

create policy "Allow anon read clients"
  on public.clients for select to anon using (true);

create policy "Allow anon write clients"
  on public.clients for all to anon using (true) with check (true);

create policy "Allow anon read visit_records"
  on public.visit_records for select to anon using (true);

create policy "Allow anon write visit_records"
  on public.visit_records for all to anon using (true) with check (true);

-- 5. 开启 Supabase Realtime 实时推送
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'clients'
  ) then
    alter publication supabase_realtime add table public.clients;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'visit_records'
  ) then
    alter publication supabase_realtime add table public.visit_records;
  end if;
end $$;
