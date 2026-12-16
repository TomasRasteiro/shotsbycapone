alter table public.photographs
  add column if not exists show_on_homepage boolean not null default false;

create index if not exists photographs_homepage_published_order_idx
  on public.photographs(display_order, created_at)
  where show_on_homepage = true and is_published = true;

comment on column public.photographs.show_on_homepage is
  'When true, include this published photograph in the homepage hero slideshow.';
