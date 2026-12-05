alter table public.products
  add column if not exists sale_price numeric(10,2),
  add column if not exists is_on_sale boolean not null default false,
  add column if not exists sold_out boolean not null default false;

create table if not exists public.hero_banners (
  id uuid primary key default gen_random_uuid(),
  store_slug text not null,
  image_url text not null,
  active boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists hero_banners_store_active_position_idx
  on public.hero_banners (store_slug, active, position, created_at desc);

grant select on public.hero_banners to anon, authenticated;
grant insert, update, delete on public.hero_banners to authenticated;
grant all on public.hero_banners to service_role;
alter table public.hero_banners enable row level security;

drop policy if exists "Anyone reads active hero banners" on public.hero_banners;
create policy "Anyone reads active hero banners" on public.hero_banners
  for select to anon, authenticated
  using (active = true or (select public.has_role((select auth.uid()), 'admin')));

drop policy if exists "Admins insert hero banners" on public.hero_banners;
create policy "Admins insert hero banners" on public.hero_banners
  for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));

drop policy if exists "Admins update hero banners" on public.hero_banners;
create policy "Admins update hero banners" on public.hero_banners
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

drop policy if exists "Admins delete hero banners" on public.hero_banners;
create policy "Admins delete hero banners" on public.hero_banners
  for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

insert into storage.buckets (id, name, public)
values ('store-assets', 'store-assets', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Public reads store assets" on storage.objects;
create policy "Public reads store assets" on storage.objects
  for select using (bucket_id = 'store-assets');

drop policy if exists "Admins upload store assets" on storage.objects;
create policy "Admins upload store assets" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'store-assets'
    and (select public.has_role((select auth.uid()), 'admin'))
  );

drop policy if exists "Admins update store assets" on storage.objects;
create policy "Admins update store assets" on storage.objects
  for update to authenticated
  using (bucket_id = 'store-assets' and (select public.has_role((select auth.uid()), 'admin')))
  with check (bucket_id = 'store-assets' and (select public.has_role((select auth.uid()), 'admin')));

drop policy if exists "Admins delete store assets" on storage.objects;
create policy "Admins delete store assets" on storage.objects
  for delete to authenticated
  using (bucket_id = 'store-assets' and (select public.has_role((select auth.uid()), 'admin')));