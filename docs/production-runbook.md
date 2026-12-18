# Treasure Gate Travel — Production Runbook & Maintenance Guide

## 1. Configuration & Secrets Reference
- **Frontend Config (`assets/js/config.js`):**
  - `appName`: Display brand name (`Treasure Gate Travel`).
  - `defaultLanguage` / `supportedLanguages`: `'en'` and `'ar'`.
  - `defaultCurrency`: `'USD'`.
  - `whatsappNumber`: Fallback digits-only WhatsApp number (overridden by `website_settings.whatsapp_number` when available).
  - `supabase.url` & `supabase.anonKey`: Public Supabase project URL and publishable/anon key.
- **Secret Keys (Never in Frontend):**
  - Never put a Supabase `service_role` key in HTML, CSS, or frontend JavaScript.
  - Store email provider keys (such as `RESEND_API_KEY`) only in Supabase Edge Function secrets (`supabase secrets set RESEND_API_KEY=...`).

## 2. Database, RLS & Storage Setup
1. Execute `supabase/migrations/001_initial_schema.sql` in the Supabase SQL Editor.
2. Execute `supabase/migrations/002_rls_and_storage.sql` to enable Row Level Security on all tables and create buckets (`logos`, `destinations`, `packages`, `hotels`, `tours`, `testimonials`).
3. Execute `supabase/migrations/003_profile_country_fields.sql` to add registration country-of-residence and nationality fields to customer profiles.
4. Optionally execute `supabase/seed/seed.sql` for sample destinations, packages, hotels, tours, and testimonials.

## 3. Admin & Customer Account Operations
- **Customer Accounts (`pages/account.html`):**
  - Customers register with their country of residence and nationality, log in, reset passwords, update profile fields (`full_name`, `phone`), and view their own `travel_requests` filtered by `user_id = auth.uid()`.
- **Admin Dashboard (`admin/index.html`):**
  - Sign in using an account that has a row in `public.user_roles` with `role` set to `'admin'` or `'super_admin'`.
  - Non-admin accounts are signed out immediately with an access-denied message.
  - Administrators can review KPIs, update booking request statuses (`New Request`, `Under Review`, `Quotation Sent`, `Customer Approved`, `Confirmed`, `Completed`, `Cancelled`), record internal notes, export CSVs, add/delete packages with validated image uploads (PNG/JPG/WEBP/SVG, max 5 MB), and update `website_settings`.

## 4. Security & Booking Workflow Checklist
- **Enquiry vs. Confirmation:** Submitted travel requests and custom holidays start as `New Request` with a generated `WGT-...` reference code; they are quotations/enquiries, not automatic confirmed reservations.
- **Authorization:** Admin status is verified from `public.user_roles` via `public.is_admin()` in Postgres and `checkIsAdmin()` in JS—never from `localStorage`.
- **XSS & URL Safety:** Dynamic HTML strings escape user/DB text via `escapeHtml()`, and URLs are checked before use.
- **Rate Limiting:** Client-side submission throttling pairs with database RLS and Edge Function validation.

## 5. End-to-End Verification Matrix
- **Layouts:** Desktop (>1024px), Tablet (601px–1024px), Mobile (<=600px) with no horizontal overflow.
- **Languages:** Toggle between English (`ltr`, `Inter`) and Arabic (`rtl`, `Cairo`) across root, `/pages/*`, and `/admin/*`.
- **Forms & Flows:** Homepage search redirect, package search/filter/sort, package details by `?slug=...`, custom holiday duration calculator, travel request reference generation, contact form + WhatsApp links, customer auth/profile/requests, and admin status/CSV/package CRUD.

## 6. Ongoing Maintenance
- **Weekly:** Check new `travel_requests` and `enquiries` in the Admin Dashboard; review Supabase Auth & Edge Function logs for errors.
- **Monthly:** Audit `public.user_roles` and Supabase Storage bucket usage; update seasonal offers, destinations, and hotel/package pricing.
- **Releases:** Test changes locally via VS Code Live Server, commit with clear messages in PowerShell, push to `main` on GitHub, and confirm the Cloudflare Pages deployment succeeds.