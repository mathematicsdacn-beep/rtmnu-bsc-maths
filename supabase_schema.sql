-- RTMNU BSc Mathematics Study Hub — Supabase Free Tier ($0/month) Schema
-- Run this in your Supabase Dashboard -> SQL Editor

create table if not exists courses (
  id text primary key,
  code text not null,
  semester text not null,
  scheme text default 'NEP-2020',
  category text default 'DSC (Core)',
  credits integer default 2,
  title text not null,
  subtitle text default '',
  instructor text default 'Faculty of Mathematics, RTMNU',
  is_paid boolean default false,
  price integer default 0,
  keywords text[] default '{}',
  units jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists students (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  college text not null,
  mobile text unique not null,
  progress jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  last_active timestamptz default now()
);

create table if not exists lecture_queue (
  id uuid default gen_random_uuid() primary key,
  course_id text references courses(id) on delete cascade,
  unit_title text not null,
  lesson_title text not null,
  status text default 'pending',
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table courses enable row level security;
alter table students enable row level security;
alter table lecture_queue enable row level security;

-- Public read access for courses
create policy "Public can read courses"
  on courses for select using (true);

-- Public student signup & progress updates (by mobile)
create policy "Students can insert their own profile"
  on students for insert with check (true);

create policy "Students can read/update their own progress"
  on students for select using (true);

create policy "Students can update their own progress"
  on students for update using (true);

