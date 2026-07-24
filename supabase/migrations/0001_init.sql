-- Ebook store schema: profiles, categories, books, purchases
-- Run via `supabase db push` or paste into the SQL editor.

create extension if not exists "pgcrypto";

-- ============================================================
-- Tables
-- ============================================================

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  description text,
  cover_url text,
  file_path text not null, -- object path inside the private "book-files" storage bucket
  price numeric(10, 2) not null check (price >= 0),
  category_id uuid references public.categories (id) on delete set null,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index books_category_id_idx on public.books (category_id);
create index books_is_published_idx on public.books (is_published);

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  book_id uuid not null references public.books (id) on delete cascade,
  amount numeric(10, 2) not null,
  status text not null default 'pending' check (status in ('pending', 'completed', 'failed', 'refunded')),
  stripe_session_id text unique,
  stripe_payment_intent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index purchases_user_id_idx on public.purchases (user_id);
create index purchases_book_id_idx on public.purchases (book_id);

-- Prevent a user from ending up with two completed purchases of the same book
create unique index purchases_user_book_completed_uidx
  on public.purchases (user_id, book_id)
  where (status = 'completed');

-- ============================================================
-- updated_at triggers
-- ============================================================

create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_updated_at
  before update on public.books
  for each row execute function public.set_updated_at();

create trigger set_updated_at
  before update on public.purchases
  for each row execute function public.set_updated_at();

-- ============================================================
-- Auto-create a profile row when a new auth user signs up
-- ============================================================

create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- Row Level Security
-- ============================================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.books enable row level security;
alter table public.purchases enable row level security;

-- profiles: a user can read/update only their own profile.
-- Inserts happen only via the handle_new_user trigger (security definer),
-- so no insert policy is needed for regular users.
create policy "profiles are viewable by owner"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles are editable by owner"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- categories: public read. Writes are done via the service role (admin), so no
-- insert/update/delete policies are defined for anon/authenticated roles.
create policy "categories are publicly viewable"
  on public.categories for select
  using (true);

-- books: only published books are visible to anon/authenticated users.
-- Writes go through the service role (admin dashboard / internal tooling).
create policy "published books are publicly viewable"
  on public.books for select
  using (is_published = true);

-- purchases: a user can see their own purchase history and create their own
-- pending purchase row (used right before redirecting to Stripe Checkout).
-- Only the webhook (service role, bypasses RLS) may move a purchase to
-- 'completed'/'failed', so there is no update policy for regular users.
create policy "purchases are viewable by owner"
  on public.purchases for select
  using (auth.uid() = user_id);

create policy "users can create their own pending purchase"
  on public.purchases for insert
  with check (auth.uid() = user_id and status = 'pending');

-- ============================================================
-- Storage: private bucket for book files
-- ============================================================

insert into storage.buckets (id, name, public)
values ('book-files', 'book-files', false)
on conflict (id) do nothing;

-- No storage.objects policies are added for anon/authenticated roles, which
-- means the bucket is only reachable via the service role. The app never
-- exposes the bucket directly: a server route checks `purchases` for
-- (user_id, book_id, status = 'completed') and then mints a short-lived
-- signed URL with the service role key. See lib/supabase/admin.ts.
