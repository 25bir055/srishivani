begin;
create schema if not exists silk;
revoke all on schema silk from public;
create table if not exists silk.categories (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.categories enable row level security;
revoke all on silk.categories from public;
create unique index if not exists categories_key on silk.categories ((data->>'slug'));
create table if not exists silk.users (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.users enable row level security;
revoke all on silk.users from public;
create unique index if not exists users_key on silk.users ((data->>'email'));
create table if not exists silk.products (
 id text primary key, data jsonb not null check (data->>'_id'=id), check ((data->>'price')::numeric <= (data->>'mrp')::numeric and (data->>'stock')::int >= 0)
);
alter table silk.products enable row level security;
revoke all on silk.products from public;
create unique index if not exists products_key on silk.products ((data->>'slug'));
create table if not exists silk.orders (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.orders enable row level security;
revoke all on silk.orders from public;
create unique index if not exists orders_key on silk.orders ((data->>'orderNo'));
create table if not exists silk.reviews (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.reviews enable row level security;
revoke all on silk.reviews from public;
create unique index if not exists reviews_key on silk.reviews ((data->>'product'),(data->>'user'));
create table if not exists silk.coupons (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.coupons enable row level security;
revoke all on silk.coupons from public;
create unique index if not exists coupons_key on silk.coupons ((data->>'code'));
create index if not exists orders_owner on silk.orders ((data->>'user'));
create table if not exists silk.custom_requests (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.custom_requests enable row level security;
revoke all on silk.custom_requests from public;
commit;
