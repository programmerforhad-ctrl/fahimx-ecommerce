-- ============================================================
-- FahimX & Co. E-commerce — Supabase Schema
-- Run this ENTIRE file once in: Supabase Dashboard → SQL Editor → New query → Run
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- 1. PROFILES (extends Supabase auth.users with role + info)
-- ------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz default now()
);

create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, new.raw_user_meta_data->>'full_name', 'customer');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ------------------------------------------------------------
-- 2. CATEGORIES
-- ------------------------------------------------------------
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_en text not null,
  name_bn text not null,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- ------------------------------------------------------------
-- 3. PRODUCTS
-- ------------------------------------------------------------
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references categories(id) on delete set null,
  name_en text not null,
  name_bn text not null,
  description_en text default '',
  description_bn text default '',
  price numeric(10,2) not null,
  discount_price numeric(10,2),
  images text[] default '{}',
  colors text[] default '{}',
  sizes text[] default '{}',
  stock int not null default 0,
  is_active boolean default true,
  rating_avg numeric(3,2) default 0,
  rating_count int default 0,
  created_at timestamptz default now()
);

create index if not exists idx_products_category on products(category_id);

-- ------------------------------------------------------------
-- 4. REVIEWS
-- ------------------------------------------------------------
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  customer_name text not null,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz default now()
);

create or replace function update_product_rating()
returns trigger as $$
begin
  update products p
  set rating_count = (select count(*) from reviews where product_id = coalesce(new.product_id, old.product_id)),
      rating_avg = (select coalesce(avg(rating),0) from reviews where product_id = coalesce(new.product_id, old.product_id))
  where p.id = coalesce(new.product_id, old.product_id);
  return null;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_review_change on reviews;
create trigger trg_review_change
  after insert or update or delete on reviews
  for each row execute procedure update_product_rating();

-- ------------------------------------------------------------
-- 5. DELIVERY CHARGES (per district — admin controlled)
-- ------------------------------------------------------------
create table if not exists delivery_charges (
  id uuid primary key default gen_random_uuid(),
  district text unique not null,
  charge numeric(10,2) not null default 0
);

-- ------------------------------------------------------------
-- 6. WISHLIST
-- ------------------------------------------------------------
create table if not exists wishlist (
  customer_id uuid references auth.users(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (customer_id, product_id)
);

-- ------------------------------------------------------------
-- 7. ORDERS + ORDER ITEMS
-- ------------------------------------------------------------
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null default (to_char(now(),'YYMMDD') || substr(gen_random_uuid()::text,1,6)),
  customer_id uuid references auth.users(id) on delete set null,
  full_name text not null,
  mobile text not null,
  address text not null,
  district text not null,
  area_thana text not null,
  notes text,
  email text,
  subtotal numeric(10,2) not null,
  delivery_charge numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  payment_method text not null default 'COD',
  status text not null default 'Pending' check (status in ('Pending','Processing','Shipped','Delivered','Cancelled')),
  created_at timestamptz default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null,
  price numeric(10,2) not null,
  quantity int not null,
  color text,
  size text
);

-- ------------------------------------------------------------
-- 8. SITE SETTINGS (single row — a-to-z admin control)
-- ------------------------------------------------------------
create table if not exists site_settings (
  id int primary key default 1,
  company_name text default 'FahimX & Co.',
  logo_url text default '',
  primary_color text default '#000000',
  secondary_color text default '#ffffff',
  default_language text default 'bn',
  phone text default '',
  email text default '',
  address text default '',
  facebook_url text default '',
  instagram_url text default '',
  whatsapp_number text default '',
  copyright_text text default 'FahimX & Co. — All Rights Reserved',
  check (id = 1)
);
insert into site_settings (id) values (1) on conflict (id) do nothing;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table profiles enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table reviews enable row level security;
alter table delivery_charges enable row level security;
alter table wishlist enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table site_settings enable row level security;

create or replace function is_admin()
returns boolean as $$
  select exists (
    select 1 from profiles where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer stable;

create policy "profiles_select_own_or_admin" on profiles for select using (auth.uid() = id or is_admin());
create policy "profiles_update_own" on profiles for update using (auth.uid() = id);

create policy "categories_public_read" on categories for select using (true);
create policy "categories_admin_write" on categories for insert with check (is_admin());
create policy "categories_admin_update" on categories for update using (is_admin());
create policy "categories_admin_delete" on categories for delete using (is_admin());

create policy "products_public_read" on products for select using (is_active = true or is_admin());
create policy "products_admin_write" on products for insert with check (is_admin());
create policy "products_admin_update" on products for update using (is_admin());
create policy "products_admin_delete" on products for delete using (is_admin());

create policy "reviews_public_read" on reviews for select using (true);
create policy "reviews_public_insert" on reviews for insert with check (true);
create policy "reviews_admin_delete" on reviews for delete using (is_admin());

create policy "delivery_public_read" on delivery_charges for select using (true);
create policy "delivery_admin_write" on delivery_charges for insert with check (is_admin());
create policy "delivery_admin_update" on delivery_charges for update using (is_admin());
create policy "delivery_admin_delete" on delivery_charges for delete using (is_admin());

create policy "wishlist_owner_all" on wishlist for all using (auth.uid() = customer_id) with check (auth.uid() = customer_id);

create policy "orders_insert_anyone" on orders for insert with check (true);
create policy "orders_select_own_or_admin" on orders for select using (auth.uid() = customer_id or is_admin());
create policy "orders_admin_update" on orders for update using (is_admin());

create policy "order_items_insert_anyone" on order_items for insert with check (true);
create policy "order_items_select" on order_items for select using (
  exists (select 1 from orders o where o.id = order_id and (o.customer_id = auth.uid() or is_admin()))
);

create policy "settings_public_read" on site_settings for select using (true);
create policy "settings_admin_update" on site_settings for update using (is_admin());

-- ============================================================
-- SEED DATA
-- ============================================================
insert into categories (slug, name_en, name_bn, sort_order) values
  ('man-fashion', 'Man Fashion', 'পুরুষ ফ্যাশন', 1),
  ('woman-fashion', 'Woman Fashion', 'নারী ফ্যাশন', 2),
  ('sports', 'Sports', 'স্পোর্টস', 3),
  ('technology', 'Technology', 'টেকনোলজি', 4)
on conflict (slug) do nothing;

insert into delivery_charges (district, charge) values
  ('Dhaka', 70),
  ('Chattogram', 120),
  ('Sylhet', 120),
  ('Rajshahi', 130),
  ('Khulna', 130),
  ('Barishal', 140),
  ('Rangpur', 140),
  ('Mymensingh', 130)
on conflict (district) do nothing;

-- ============================================================
-- AFTER RUNNING THIS FILE:
-- 1. Go to your deployed app's /register page and sign up once
--    with the admin email/password you plan to use.
-- 2. Then run this ONE line (replace the email) to make that user an admin:
--    update profiles set role = 'admin' where id = (select id from auth.users where email = 'youradminemail@example.com');
-- 3. Go to Storage → create a PUBLIC bucket named "product-images".
-- ============================================================
