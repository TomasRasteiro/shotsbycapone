drop policy if exists "administrators read categories" on public.categories;
create policy "administrators read categories"
on public.categories for select
to authenticated
using (
  public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
);

drop policy if exists "administrators insert categories" on public.categories;
create policy "administrators insert categories"
on public.categories for insert
to authenticated
with check (
  public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
);

drop policy if exists "administrators update categories" on public.categories;
create policy "administrators update categories"
on public.categories for update
to authenticated
using (
  public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
)
with check (
  public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
);

drop policy if exists "administrators delete categories" on public.categories;
create policy "administrators delete categories"
on public.categories for delete
to authenticated
using (
  public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
);

drop policy if exists "administrators read photographs" on public.photographs;
create policy "administrators read photographs"
on public.photographs for select
to authenticated
using (
  public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
);

drop policy if exists "administrators insert photographs" on public.photographs;
create policy "administrators insert photographs"
on public.photographs for insert
to authenticated
with check (
  public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
);

drop policy if exists "administrators update photographs" on public.photographs;
create policy "administrators update photographs"
on public.photographs for update
to authenticated
using (
  public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
)
with check (
  public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
);

drop policy if exists "administrators delete photographs" on public.photographs;
create policy "administrators delete photographs"
on public.photographs for delete
to authenticated
using (
  public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
);

drop policy if exists "administrators manage contact messages" on public.contact_messages;
create policy "administrators manage contact messages"
on public.contact_messages for select
to authenticated
using (
  public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
);

drop policy if exists "administrators update contact messages" on public.contact_messages;
create policy "administrators update contact messages"
on public.contact_messages for update
to authenticated
using (
  public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
)
with check (
  public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
);

drop policy if exists "administrators read photography objects" on storage.objects;
create policy "administrators read photography objects"
on storage.objects for select
to authenticated
using (
  bucket_id = 'photography'
  and public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
);

drop policy if exists "administrators upload photography objects" on storage.objects;
create policy "administrators upload photography objects"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'photography'
  and public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
);

drop policy if exists "administrators update photography objects" on storage.objects;
create policy "administrators update photography objects"
on storage.objects for update
to authenticated
using (
  bucket_id = 'photography'
  and public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
)
with check (
  bucket_id = 'photography'
  and public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
);

drop policy if exists "administrators delete photography objects" on storage.objects;
create policy "administrators delete photography objects"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'photography'
  and public.is_administrator()
  and (auth.jwt() ->> 'aal') = 'aal2'
);
