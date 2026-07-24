# Ebook Store

Next.js (App Router) + Supabase (Postgres, Auth, Storage) + Stripe Checkout.

## Stack

- Next.js 16, TypeScript, Tailwind CSS
- Supabase: Postgres + RLS, Auth, private Storage bucket
- Stripe Checkout + webhooks
- Deploy target: Vercel

## Project setup

### 1. Create the Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL Editor, run `supabase/migrations/0001_init.sql`. This creates the
   `profiles` / `categories` / `books` / `purchases` tables, RLS policies, the
   `handle_new_user` trigger, and the private `book-files` Storage bucket.
3. Upload ebook files (PDF/EPUB) to the `book-files` bucket and insert rows into
   `books` with `file_path` pointing at the uploaded object path, e.g.
   `insert into books (title, author, file_path, price, is_published) values (...)`.
   Inserts/updates to `books`/`categories` go through the Supabase dashboard or
   the service-role key — there is no client-side write policy by design.

### 2. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in:

| Variable                          | Where to find it                                                        |
| ---------------------------------- | ------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`         | Supabase project → Settings → API → Project URL                          |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`    | Supabase project → Settings → API → `anon` `public` key                  |
| `SUPABASE_SERVICE_ROLE_KEY`        | Supabase project → Settings → API → `service_role` key (**server only**) |
| `STRIPE_SECRET_KEY`                | Stripe Dashboard → Developers → API keys                                 |
| `STRIPE_WEBHOOK_SECRET`            | See webhook setup below                                                  |
| `NEXT_PUBLIC_SITE_URL`             | `http://localhost:3000` locally, your Vercel URL in production           |

### 3. Run locally

```bash
npm install
npm run dev
```

To receive Stripe webhooks locally, use the Stripe CLI:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copy the `whsec_...` value it prints into `STRIPE_WEBHOOK_SECRET`.

## Deploying to Vercel

1. Push this repo to GitHub/GitLab/Bitbucket and import it in
   [Vercel → New Project](https://vercel.com/new). Framework preset "Next.js"
   is auto-detected; no custom build command is needed.
2. In the Vercel project → Settings → Environment Variables, add all the
   variables from `.env.local.example` (Production and Preview). Set
   `NEXT_PUBLIC_SITE_URL` to your production domain
   (e.g. `https://your-app.vercel.app`).
3. Deploy.
4. In Stripe Dashboard → Developers → Webhooks, add an endpoint pointing at
   `https://<your-domain>/api/webhooks/stripe`, listening for
   `checkout.session.completed` (and optionally `checkout.session.expired`).
   Copy the generated signing secret into the `STRIPE_WEBHOOK_SECRET` env var
   in Vercel and redeploy so the function picks it up.
5. In Supabase → Authentication → URL Configuration, add your production
   domain to the Site URL / Redirect URLs list so `/auth/callback` works for
   email confirmation and OAuth.

## Data flow

1. `/books` lists rows where `is_published = true` (public read via RLS).
2. Sign up / login via Supabase Auth (`app/(auth)/login`, `app/(auth)/signup`).
3. Buying a book (`/books/[id]` → `BuyButton`) hits `POST /api/checkout`, which
   creates a `pending` purchase row and a Stripe Checkout session.
   `POST /api/webhooks/stripe` marks it `completed` once Stripe confirms
   payment.
4. `/library` lists the current user's completed purchases.
5. `/read/[bookId]` re-checks the purchase server-side, then mints a
   60-second signed Supabase Storage URL and redirects to it — the
   `book-files` bucket has no public/authenticated read policy, so this is
   the only way to reach the file.
