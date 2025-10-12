-- Creane School - Supabase schema & policies
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Auth users exist in auth.users
-- App users profile table mirrors role and school-specific fields
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text not null check (role in ('admin','teacher','student')),
  class text,
  section text,
  roll int,
  legacy_id text, -- e.g., class10A1 student ID
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger users_updated_at before update on public.users
for each row execute function public.set_updated_at();

-- Classes
create table if not exists public.classes (
  id uuid primary key default uuid_generate_v4(),
  class_name text not null,
  section text not null,
  assigned_teacher_id uuid references public.users(id) on delete set null,
  subjects jsonb not null default '[]'::jsonb,
  unique (class_name, section)
);

-- Attendance
create table if not exists public.attendance (
  id uuid primary key default uuid_generate_v4(),
  student_id uuid not null references public.users(id) on delete cascade,
  date date not null,
  status text not null check (status in ('present','absent')),
  marked_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (student_id, date)
);

-- Homework
create table if not exists public.homework (
  id uuid primary key default uuid_generate_v4(),
  teacher_id uuid not null references public.users(id) on delete cascade,
  class text not null,
  section text not null,
  subject text not null,
  content text,
  file_url text,
  created_at timestamptz not null default now()
);

-- Notices
create table if not exists public.notices (
  id uuid primary key default uuid_generate_v4(),
  posted_by uuid not null references public.users(id) on delete cascade,
  audience text not null, -- 'all' or class name like '10-A' or '10' etc
  content text,
  file_url text,
  created_at timestamptz not null default now()
);

-- Timetable: per class/section, day/time slots
create table if not exists public.timetable (
  id uuid primary key default uuid_generate_v4(),
  class text not null,
  section text not null,
  day_of_week int not null check (day_of_week between 1 and 7), -- 1 Mon ... 7 Sun
  period int not null check (period between 1 and 12),
  subject text not null,
  teacher_id uuid references public.users(id) on delete set null,
  room text,
  unique (class, section, day_of_week, period)
);

-- Storage buckets for uploads
insert into storage.buckets (id, name, public) values ('materials', 'materials', true)
on conflict (id) do nothing;

-- RLS
alter table public.users enable row level security;
alter table public.classes enable row level security;
alter table public.attendance enable row level security;
alter table public.homework enable row level security;
alter table public.notices enable row level security;
alter table public.timetable enable row level security;

-- Helper: check if user is admin
create or replace function public.is_admin(uid uuid)
returns boolean language sql stable as $$
  select exists(select 1 from public.users where id = uid and role = 'admin');
$$;

-- USERS policies
create policy "users self read" on public.users
for select using (auth.uid() = id or public.is_admin(auth.uid()));

create policy "users admin insert" on public.users
for insert with check (public.is_admin(auth.uid()));

create policy "users admin update" on public.users
for update using (public.is_admin(auth.uid()));

create policy "users admin delete" on public.users
for delete using (public.is_admin(auth.uid()));

-- CLASSES policies
create policy "classes read" on public.classes
for select using (true);

create policy "classes write admin" on public.classes
for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- ATTENDANCE policies
create policy "attendance read own or admin or teacher" on public.attendance
for select using (
  public.is_admin(auth.uid())
  or exists(select 1 from public.users u where u.id = auth.uid() and u.role = 'teacher')
  or exists(select 1 from public.users u where u.id = auth.uid() and u.role = 'student' and u.id = student_id)
);

create policy "attendance teachers insert" on public.attendance
for insert with check (
  public.is_admin(auth.uid())
  or exists(select 1 from public.users u where u.id = auth.uid() and u.role = 'teacher')
);

create policy "attendance teachers update" on public.attendance
for update using (
  public.is_admin(auth.uid()) or exists(select 1 from public.users u where u.id = auth.uid() and u.role = 'teacher')
);

-- HOMEWORK policies
create policy "homework read" on public.homework for select using (true);
create policy "homework write teachers/admin" on public.homework for all using (
  public.is_admin(auth.uid()) or exists(select 1 from public.users u where u.id = auth.uid() and u.role = 'teacher')
) with check (
  public.is_admin(auth.uid()) or exists(select 1 from public.users u where u.id = auth.uid() and u.role = 'teacher')
);

-- NOTICES policies
create policy "notices read" on public.notices for select using (true);
create policy "notices write teachers/admin" on public.notices for all using (
  public.is_admin(auth.uid()) or exists(select 1 from public.users u where u.id = auth.uid() and u.role in ('teacher','admin'))
) with check (
  public.is_admin(auth.uid()) or exists(select 1 from public.users u where u.id = auth.uid() and u.role in ('teacher','admin'))
);

-- TIMETABLE policies
create policy "timetable read" on public.timetable for select using (true);
create policy "timetable write admin" on public.timetable for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- STORAGE policies
create policy "public read materials" on storage.objects
for select using (bucket_id = 'materials');

create policy "write materials teachers admin" on storage.objects
for insert with check (bucket_id = 'materials' and (
  public.is_admin(auth.uid()) or exists(select 1 from public.users u where u.id = auth.uid() and u.role in ('teacher','admin'))
));

-- Function to upsert profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', new.email), coalesce(new.raw_user_meta_data->>'role','student'))
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
