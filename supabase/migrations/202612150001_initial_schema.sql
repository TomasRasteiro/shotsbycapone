create extension if not exists pgcrypto with schema public;

create table if not exists public.administrator_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  role text not null default 'administrator' check (role in ('administrator')),
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_pt text not null check (char_length(name_pt) between 1 and 120),
  name_en text not null check (char_length(name_en) between 1 and 120),
  description_pt text,
  description_en text,
  cover_image_url text,
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.photographs (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  title_pt text,
  title_en text,
  description_pt text,
  description_en text,
  image_url text not null,
  storage_path text,
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (char_length(email) between 3 and 254),
  subject text not null check (char_length(subject) between 2 and 150),
  message text not null check (char_length(message) between 10 and 5000),
  status text not null default 'new' check (status in ('new', 'reviewed', 'archived')),
  created_at timestamptz not null default now()
);

create index if not exists categories_published_order_idx
  on public.categories(display_order, created_at)
  where is_published = true;

create index if not exists photographs_category_published_order_idx
  on public.photographs(category_id, display_order, created_at)
  where is_published = true;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
before update on public.categories
for each row execute function public.set_updated_at();

drop trigger if exists photographs_set_updated_at on public.photographs;
create trigger photographs_set_updated_at
before update on public.photographs
for each row execute function public.set_updated_at();

create or replace function public.is_administrator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.administrator_profiles
    where user_id = auth.uid()
      and role = 'administrator'
  );
$$;

revoke execute on function public.is_administrator() from public, anon;
grant execute on function public.is_administrator() to authenticated;

alter table public.administrator_profiles enable row level security;
alter table public.categories enable row level security;
alter table public.photographs enable row level security;
alter table public.contact_messages enable row level security;

drop policy if exists "published categories are public" on public.categories;
create policy "published categories are public"
on public.categories for select
to anon, authenticated
using (is_published = true);

drop policy if exists "administrators read categories" on public.categories;
create policy "administrators read categories"
on public.categories for select
to authenticated
using (public.is_administrator());

drop policy if exists "administrators insert categories" on public.categories;
create policy "administrators insert categories"
on public.categories for insert
to authenticated
with check (public.is_administrator());

drop policy if exists "administrators update categories" on public.categories;
create policy "administrators update categories"
on public.categories for update
to authenticated
using (public.is_administrator())
with check (public.is_administrator());

drop policy if exists "administrators delete categories" on public.categories;
create policy "administrators delete categories"
on public.categories for delete
to authenticated
using (public.is_administrator());

drop policy if exists "published photographs are public" on public.photographs;
create policy "published photographs are public"
on public.photographs for select
to anon, authenticated
using (
  is_published = true
  and exists (
    select 1
    from public.categories c
    where c.id = photographs.category_id
      and c.is_published = true
  )
);

drop policy if exists "administrators read photographs" on public.photographs;
create policy "administrators read photographs"
on public.photographs for select
to authenticated
using (public.is_administrator());

drop policy if exists "administrators insert photographs" on public.photographs;
create policy "administrators insert photographs"
on public.photographs for insert
to authenticated
with check (public.is_administrator());

drop policy if exists "administrators update photographs" on public.photographs;
create policy "administrators update photographs"
on public.photographs for update
to authenticated
using (public.is_administrator())
with check (public.is_administrator());

drop policy if exists "administrators delete photographs" on public.photographs;
create policy "administrators delete photographs"
on public.photographs for delete
to authenticated
using (public.is_administrator());

drop policy if exists "profiles are private" on public.administrator_profiles;
create policy "profiles are private"
on public.administrator_profiles for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "administrators manage contact messages" on public.contact_messages;
create policy "administrators manage contact messages"
on public.contact_messages for select
to authenticated
using (public.is_administrator());

drop policy if exists "administrators update contact messages" on public.contact_messages;
create policy "administrators update contact messages"
on public.contact_messages for update
to authenticated
using (public.is_administrator())
with check (public.is_administrator());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'photography',
  'photography',
  false,
  20971520,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "administrators read photography objects" on storage.objects;
create policy "administrators read photography objects"
on storage.objects for select
to authenticated
using (
  bucket_id = 'photography'
  and public.is_administrator()
);

drop policy if exists "administrators upload photography objects" on storage.objects;
create policy "administrators upload photography objects"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'photography'
  and public.is_administrator()
);

drop policy if exists "administrators update photography objects" on storage.objects;
create policy "administrators update photography objects"
on storage.objects for update
to authenticated
using (
  bucket_id = 'photography'
  and public.is_administrator()
)
with check (
  bucket_id = 'photography'
  and public.is_administrator()
);

drop policy if exists "administrators delete photography objects" on storage.objects;
create policy "administrators delete photography objects"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'photography'
  and public.is_administrator()
);
