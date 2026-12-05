create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create or replace function public.handle_first_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_first_admin after insert on auth.users
  for each row execute function public.handle_first_admin();

create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_slug text not null,
  name text not null,
  description text not null default '',
  price numeric(10,2) not null default 0,
  category text not null default 'polo',
  sizes text[] not null default '{}',
  material text not null default '',
  image_url text not null default '',
  images text[] not null default '{}',
  badge text,
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index products_store_active_idx on public.products (store_slug, active, created_at desc);
grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Anon reads active products" on public.products for select to anon using (active = true);
create policy "Read active or admin all" on public.products for select to authenticated
  using (active = true or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert products" on public.products for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update products" on public.products for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete products" on public.products for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.store_settings (
  store_slug text primary key,
  announcement text,
  hero_title text,
  hero_subtitle text,
  banner_url text,
  coupons jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
grant select on public.store_settings to anon;
grant select, insert, update, delete on public.store_settings to authenticated;
grant all on public.store_settings to service_role;
alter table public.store_settings enable row level security;
create policy "Anyone reads settings" on public.store_settings for select to anon, authenticated using (true);
create policy "Admins insert settings" on public.store_settings for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update settings" on public.store_settings for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete settings" on public.store_settings for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

insert into public.store_settings (store_slug, coupons) values
  ('traje-comstore', '[{"code":"TRAJE10","percent":10}]'::jsonb);