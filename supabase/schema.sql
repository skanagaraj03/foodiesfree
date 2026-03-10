-- Foodiesfree schema and policies
create extension if not exists "uuid-ossp";

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists posts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('FREE_FOOD', 'CHEAP_FOOD')),
  title text not null,
  description text not null,
  image_url text,
  address text not null,
  state text not null,
  district text not null,
  city text not null,
  lat double precision,
  lng double precision,
  food_time timestamptz,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists comments (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null references posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists votes (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null references posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  vote_type text not null check (vote_type in ('up', 'down')),
  created_at timestamptz not null default now(),
  unique (post_id, user_id)
);

create table if not exists post_contacts (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null unique references posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  mobile_number text not null,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;
alter table posts enable row level security;
alter table comments enable row level security;
alter table votes enable row level security;
alter table post_contacts enable row level security;

create or replace function is_admin(uid uuid)
returns boolean
language sql
stable
as $$
  select exists(select 1 from profiles p where p.id = uid and p.role = 'admin');
$$;

create policy "profiles-self-read" on profiles for select using (auth.uid() = id);
create policy "profiles-self-upsert" on profiles for insert with check (auth.uid() = id);

create policy "posts-public-read-approved" on posts for select using (status = 'approved' or auth.uid() = user_id or is_admin(auth.uid()));
create policy "posts-create-own" on posts for insert with check (auth.uid() = user_id);
create policy "posts-update-admin" on posts for update using (is_admin(auth.uid()));

create policy "comments-read-approved-posts" on comments
for select using (exists(select 1 from posts p where p.id = post_id and (p.status = 'approved' or p.user_id = auth.uid() or is_admin(auth.uid()))));
create policy "comments-create-auth" on comments for insert with check (auth.uid() = user_id);

create policy "votes-read-all" on votes for select using (true);
create policy "votes-upsert-own" on votes for insert with check (auth.uid() = user_id);
create policy "votes-update-own" on votes for update using (auth.uid() = user_id);

create policy "contacts-create-own" on post_contacts for insert with check (auth.uid() = user_id);
create policy "contacts-admin-read-only" on post_contacts for select using (is_admin(auth.uid()));

create or replace function create_profile_on_signup()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles(id, full_name) values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function create_profile_on_signup();
