create table if not exists post_contacts (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null unique references posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  mobile_number text not null,
  created_at timestamptz not null default now()
);

alter table post_contacts enable row level security;

drop policy if exists "contacts-create-own" on post_contacts;
create policy "contacts-create-own" on post_contacts
for insert with check (auth.uid() = user_id);

drop policy if exists "contacts-admin-read-only" on post_contacts;
create policy "contacts-admin-read-only" on post_contacts
for select using (
  exists (
    select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'
  )
);
