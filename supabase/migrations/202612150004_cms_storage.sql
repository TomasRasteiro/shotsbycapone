alter table public.categories
  add column if not exists cover_storage_path text;

create or replace function public.is_administrator()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.administrator_profiles
    where user_id = auth.uid()
      and role = 'administrator'
  );
$$;

create index if not exists categories_published_cover_path_idx
  on public.categories(cover_storage_path)
  where is_published = true and cover_storage_path is not null;

create index if not exists photographs_published_storage_path_idx
  on public.photographs(storage_path)
  where is_published = true and storage_path is not null;

drop policy if exists "published photography objects are readable" on storage.objects;
create policy "published photography objects are readable"
on storage.objects for select
to anon, authenticated
using (
  bucket_id = 'photography'
  and (
    exists (
      select 1
      from public.categories c
      where c.cover_storage_path = storage.objects.name
        and c.is_published = true
    )
    or exists (
      select 1
      from public.photographs p
      join public.categories c on c.id = p.category_id
      where p.storage_path = storage.objects.name
        and p.is_published = true
        and c.is_published = true
    )
  )
);

create table if not exists public.upload_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  uploaded_at timestamptz not null default now()
);

create index if not exists upload_events_user_time_idx
  on public.upload_events(user_id, uploaded_at desc);

alter table public.upload_events enable row level security;
revoke all on table public.upload_events from anon, authenticated;

create or replace function public.consume_admin_upload_slot()
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  actor_id uuid := auth.uid();
  recent_uploads integer;
begin
  if actor_id is null or not public.is_administrator() then
    return false;
  end if;

  perform pg_advisory_xact_lock(hashtext(actor_id::text));

  delete from public.upload_events
  where user_id = actor_id
    and uploaded_at < now() - interval '1 day';

  select count(*)::integer
  into recent_uploads
  from public.upload_events
  where user_id = actor_id
    and uploaded_at >= now() - interval '10 minutes';

  if recent_uploads >= 30 then
    return false;
  end if;

  insert into public.upload_events (user_id) values (actor_id);
  return true;
end;
$$;

revoke execute on function public.consume_admin_upload_slot() from public, anon;
grant execute on function public.consume_admin_upload_slot() to authenticated;
