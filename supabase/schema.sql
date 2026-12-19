-- Run this in the Supabase SQL editor.
-- This gives backend/database access the same domain restriction as the app.

create or replace function public.is_allowed_hbplus_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    auth.uid() is not null
    and lower(coalesce(auth.jwt() ->> 'email', ''))
      ~ '^[^@]+@hbplus\.fit$';
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Allowed users can view their profile" on public.profiles;
create policy "Allowed users can view their profile"
on public.profiles
for select
to authenticated
using (
  public.is_allowed_hbplus_user()
  and id = auth.uid()
);

drop policy if exists "Allowed users can update their profile" on public.profiles;
create policy "Allowed users can update their profile"
on public.profiles
for update
to authenticated
using (
  public.is_allowed_hbplus_user()
  and id = auth.uid()
)
with check (
  public.is_allowed_hbplus_user()
  and id = auth.uid()
);

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'user')),
  updated_at timestamptz not null default now()
);

alter table public.user_roles enable row level security;

drop policy if exists "Users can view their own role" on public.user_roles;
create policy "Users can view their own role"
on public.user_roles
for select
to authenticated
using (
  public.is_allowed_hbplus_user()
  and user_id = auth.uid()
);

revoke all on public.user_roles from anon, authenticated;
grant select on public.user_roles to authenticated;

-- After admin@hbplus.fit has signed in, run this once to grant Admin:
-- insert into public.user_roles (user_id, role)
-- select id, 'admin' from auth.users where lower(email) = 'admin@hbplus.fit'
-- on conflict (user_id) do update set role = 'admin', updated_at = now();
