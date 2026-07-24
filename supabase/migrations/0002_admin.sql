-- Admin support: is_admin flag on profiles + a public bucket for book covers.
-- Run via `supabase db push` or paste into the SQL editor.

alter table public.profiles
  add column is_admin boolean not null default false;

-- ============================================================
-- Storage: public bucket for book cover images
-- ============================================================
-- (book files themselves stay in the private "book-files" bucket created by
-- 0001_init.sql; covers are fine to serve publicly.)

insert into storage.buckets (id, name, public)
values ('book-covers', 'book-covers', true)
on conflict (id) do nothing;

create policy "book covers are publicly viewable"
  on storage.objects for select
  using (bucket_id = 'book-covers');

-- All writes to storage.objects (both buckets) go through the service-role
-- admin client from Server Actions gated by profiles.is_admin — see
-- lib/actions/*. No insert/update/delete policy is defined here for
-- anon/authenticated roles by design.

-- ============================================================
-- Make an existing user an admin
-- ============================================================
-- Run this manually after the target user has signed up at least once:
--
--   update public.profiles set is_admin = true where email = 'you@example.com';
