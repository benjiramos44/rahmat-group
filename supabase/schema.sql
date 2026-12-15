-- ============================================================
-- DATABASE SUPABASE - RAHMAT GROUP
-- ============================================================

-- 1. Buat tabel profiles jika belum ada
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  nama text not null default '',
  nomor_wa text not null default '',
  role text not null check (role in ('user', 'admin')) default 'user',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Fungsi pembantu untuk mengecek apakah user saat ini adalah admin
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- 3. Fungsi & Trigger untuk otomatis membuat profil saat ada user baru terdaftar
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nama, nomor_wa, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nama', ''),
    coalesce(new.raw_user_meta_data->>'nomor_wa', ''),
    'user' -- Selalu default 'user' untuk akun baru
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Pasang trigger pada tabel auth.users
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 4. Fungsi & Trigger pencegah perubahan kolom role oleh user biasa
-- PERBAIKAN: Mengizinkan perubahan dari Dashboard Supabase / SQL Editor (di mana auth.uid() bernilai NULL)
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Jika perubahan dilakukan dari Dashboard Supabase (Table Editor / SQL Editor), selalu IZINKAN
  if auth.uid() is null or auth.jwt()->>'role' = 'service_role' or current_user in ('postgres', 'service_role', 'supabase_admin') then
    return new;
  end if;

  -- Jika perubahan datang dari API browser pelanggan biasa dan mencoba ubah role, TOLAK
  if new.role <> old.role and not public.is_admin() then
    raise exception 'Anda tidak memiliki izin untuk mengubah peran (role).';
  end if;

  return new;
end;
$$;

drop trigger if exists check_profile_role_update on public.profiles;
create trigger check_profile_role_update
  before update on public.profiles
  for each row execute procedure public.protect_profile_role();

-- 5. Aktifkan Row Level Security (RLS) pada tabel profiles
alter table public.profiles enable row level security;

-- Policy SELECT: User biasa hanya bisa membaca profil sendiri
drop policy if exists "User biasa hanya bisa membaca profil sendiri" on public.profiles;
create policy "User biasa hanya bisa membaca profil sendiri"
  on public.profiles for select
  using (auth.uid() = id);

-- Policy SELECT: Admin bisa melihat semua data profil
drop policy if exists "Admin bisa melihat semua profil" on public.profiles;
create policy "Admin bisa melihat semua profil"
  on public.profiles for select
  using (public.is_admin());

-- Policy UPDATE: User biasa bisa mengubah profil sendiri
drop policy if exists "User bisa mengubah profil sendiri" on public.profiles;
create policy "User bisa mengubah profil sendiri"
  on public.profiles for update
  using (auth.uid() = id);

-- Policy UPDATE: Admin bisa mengubah semua profil
drop policy if exists "Admin bisa mengubah semua profil" on public.profiles;
create policy "Admin bisa mengubah semua profil"
  on public.profiles for update
  using (public.is_admin());
