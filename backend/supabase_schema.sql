-- PhytoPharm Supabase PostgreSQL Schema
-- Run this in Supabase Dashboard -> SQL Editor -> New query

-- 1. Enable UUID extension
create extension if not exists "uuid-ossp";

-- 2. User Profiles (linked to auth.users or standalone app users)
create table if not exists public.profiles (
  id uuid primary key default uuid_generate_v4(),
  auth_user_id uuid unique references auth.users(id) on delete cascade,
  username text not null,
  email text unique not null,
  contact text default '',
  address text default '',
  preferred_lang text default 'en',
  email_alerts boolean default true,
  sms_alerts boolean default true,
  dark_mode boolean default false,
  role text default 'user' check (role in ('user', 'doctor', 'admin')),
  password_hash text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. Saved Prescriptions & Scan History
create table if not exists public.prescriptions (
  id uuid primary key default uuid_generate_v4(),
  rx_code text not null,
  user_id uuid references public.profiles(id) on delete cascade,
  auth_user_id uuid references auth.users(id) on delete cascade,
  doctor_name text default 'Dr. A. Rajkumar, BSMS',
  condition_name text not null,
  source_label text default 'Manual Entry',
  status text default 'Active' check (status in ('Active', 'Completed', 'Archived')),
  medicines jsonb not null default '[]'::jsonb,
  created_at timestamptz default now()
);

-- 4. Doctor Consultations
create table if not exists public.consultations (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade,
  auth_user_id uuid references auth.users(id) on delete cascade,
  specialist_name text not null,
  consultation_type text not null check (consultation_type in ('Appointment', 'Chat', 'Video')),
  scheduled_date text not null,
  notes text default '',
  status text default 'Scheduled' check (status in ('Scheduled', 'Completed', 'Cancelled')),
  created_at timestamptz default now()
);

-- 5. Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.prescriptions enable row level security;
alter table public.consultations enable row level security;

-- 6. RLS Policies (users only access their own records)
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = auth_user_id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = auth_user_id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = auth_user_id);

drop policy if exists "Users can manage own prescriptions" on public.prescriptions;
create policy "Users can manage own prescriptions"
  on public.prescriptions for all
  using (auth.uid() = auth_user_id)
  with check (auth.uid() = auth_user_id);

drop policy if exists "Users can manage own consultations" on public.consultations;
create policy "Users can manage own consultations"
  on public.consultations for all
  using (auth.uid() = auth_user_id)
  with check (auth.uid() = auth_user_id);

-- 7. Auto-create profile row on Supabase Auth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (auth_user_id, username, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (email) do update
    set auth_user_id = excluded.auth_user_id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 8. Explicit table grants for Supabase PostgREST roles (required for client-side cross-device sync)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.prescriptions to authenticated;
grant select, insert, update, delete on public.consultations to authenticated;
