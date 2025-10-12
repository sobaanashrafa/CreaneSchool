## Creane School - School Management App

Stack: Next.js App Router + Tailwind CSS + Supabase (Auth, Postgres, Storage).

### 1) Environment Setup

Copy env template and fill Supabase keys:

```bash
cp .env.local.example .env.local
# Fill:
# NEXT_PUBLIC_SUPABASE_URL=...
# NEXT_PUBLIC_SUPABASE_ANON_KEY=...
# SUPABASE_SERVICE_ROLE_KEY=...
```

Install deps and run dev server:

```bash
pnpm install
pnpm dev
```

### 2) Supabase Schema

Run the SQL in `supabase/schema.sql` using Supabase SQL editor or CLI. This creates tables, RLS, policies, and storage bucket.

### 3) Roles & Auth

- Roles are stored in `public.users.role` and mirrored from `auth.users` via signup trigger.
- Admins can create teachers/students via `/admin/users` (uses service role on server).

### 4) App URLs

- `/login` – email or ID-style sign-in
- `/dashboard` – redirects by role to `/admin`, `/teacher`, `/student`

### 5) Features

- Admin: manage users, classes, notices, view attendance
- Teacher: mark attendance, post homework/notices
- Student: view today’s attendance, homework, notices

### 6) Deploy

Vercel:
1. Push repo; import to Vercel
2. Add env vars from step (1) in Vercel project settings
3. Build & deploy

Supabase:
1. Create project; copy URL and keys
2. Execute `supabase/schema.sql`

Storage bucket `materials` is created by the schema and is public-read.
