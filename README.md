# ShotsbyCapone

A bilingual, editorial photography portfolio and secure content-management application for Tiago Silva.

## Phase 1 status

The architecture foundation is created. Public and administrative implementation begins in later phases.

## Technology

- Next.js App Router
- React and TypeScript
- Tailwind CSS
- Supabase PostgreSQL, Auth and Storage
- Server-side authorization and validation
- Locale-prefixed routes for Portuguese and English

## Project structure

```text
src/
  app/
    [locale]/       Public bilingual pages
    admin/          Authenticated administration
    api/            Server endpoints
  components/       Shared UI
  features/         Public and administration features
  hooks/            Client hooks
  i18n/             Locale configuration and messages
  lib/              Supabase and server utilities
  types/            Shared TypeScript types
supabase/
  migrations/       Database migrations
  policies/         Security-policy documentation
```

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

Copy `.env.example` to `.env.local`. Supabase credentials are intentionally not included. Obtain the public URL and anon/publishable key from **Supabase Project Settings > API**. The service-role key must never be placed in a `NEXT_PUBLIC_*` variable.

## Supabase setup

1. Create a Supabase project.
2. Open the SQL Editor.
3. Run migrations `202612150001_initial_schema.sql`, `202612150003_admin_password_login.sql`, `202612150004_cms_storage.sql` and `202612150005_homepage_photographs.sql` in that order. If migration 002 was already applied, migration 003 replaces its AAL2 requirement while retaining administrator-role checks.
4. Copy the project URL and publishable key into `.env.local`.
5. Restart the development server.

The first migration creates the content tables, indexes, administrator role helper, initial RLS policies, and the private `photography` storage bucket. Run `supabase/migrations/202612150003_admin_password_login.sql` for the current password-only login policy. If migration `202612150002_admin_mfa_rls.sql` was already applied, migration 003 replaces its AAL2 requirement while retaining administrator-role checks. Run `supabase/migrations/202612150004_cms_storage.sql` to add category cover paths, safe public access for published images, and the server-side upload rate limit. Run `supabase/migrations/202612150005_homepage_photographs.sql` to add per-photograph homepage slideshow selection; the application uses the existing public RLS policies and does not require a service-role key.

## Administration content management

After applying migrations 001, 003, 004 and 005, sign in at `/admin/login`. The dashboard and `/admin/categories` let the administrator create, edit, publish, reorder and delete categories; each category page supports multi-image uploads, publication, ordering, replacement, moving and deletion of photographs. Open a photograph's edit page to toggle **Mostrar na página inicial**; selected photographs appear in the homepage slideshow in display order, only while both the photograph and its category are published.

Image uploads accept JPG/JPEG, PNG, WebP and AVIF, up to 20 MB per file. The server verifies the file extension, declared MIME type and decoded image format, then converts each image to high-quality WebP and strips source metadata. Uploads use randomized object names in a private bucket. Only objects referenced by published content are made readable to public visitors by Storage RLS. Uploads are limited to 30 images per administrator per 10 minutes.

The public portfolio reads published Supabase records. The homepage slideshow uses only photographs selected with **Mostrar na página inicial**; when none are selected, the hero remains empty without substituting unrelated images.

## Contact form email

The contact form sends messages to `sitecapone@gmail.com` through Gmail SMTP. Configure these server-only values in `.env.local` for local development and in the deployment environment:

```env
GMAIL_SMTP_USER=sitecapone@gmail.com
GMAIL_APP_PASSWORD=
```

Create a Google App Password for `sitecapone@gmail.com` (Google Account > Security > 2-Step Verification > App passwords) and set it as `GMAIL_APP_PASSWORD`. Use the 16-character App Password, not the account password. Do not send it in chat, commit it, or expose it through a `NEXT_PUBLIC_*` variable. Restart the app after changing local environment values. Email delivery will remain unavailable until both SMTP variables are configured.

## Initial administrator and authentication

There is no public registration and no default account or password.

1. Configure the Supabase site URL and allowed redirect URL for the local callback (`http://localhost:3000/auth/confirm`). Add the production callback when the site is deployed.
2. In **Authentication > Email Templates**, set the invitation link to `/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/admin/login`. Set the password-recovery link to `/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/admin/reset-password`.
3. In Supabase, open **Authentication > Users** and invite the client's administrator email.
4. Copy that invited user's UUID from the Users list. Before that user signs in, run the following in the SQL Editor, replacing the UUID:

   ```sql
   insert into public.administrator_profiles (user_id, role)
   values ('PASTE-AUTH-USER-UUID-HERE', 'administrator');
   ```

5. Configure `NEXT_PUBLIC_SITE_URL` in `.env.local` as `http://localhost:3000`; use the deployed origin in production.
6. The administrator accepts the invitation, sets a strong password, then signs in at `/admin/login`.
7. Configure Supabase Auth email/password rate limits and enable CAPTCHA protection for Auth if available for the project.

Every protected admin page verifies the authenticated user and administrator profile on the server, and admin table/storage policies require the administrator role. This project uses password-only admin login at the client's request; it is less resistant to account compromise than MFA. The Supabase publishable key is browser-safe; never add a secret/service-role key to client code or `NEXT_PUBLIC_*` variables.

## Validation

```bash
npm run lint
npm run build
```
