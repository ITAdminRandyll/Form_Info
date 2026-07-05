# Randyll Overseas Information Form

Bilingual English/Sinhala applicant information form built with Next.js and Supabase.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and add the Supabase project URL, publishable key, and export password.
3. Run the SQL below in the Supabase SQL editor.
4. Start the app with `npm run dev`.

## Supabase table

```sql
create table public.form_info_submissions (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  al_subject_1 text not null,
  al_grade_1 text not null check (al_grade_1 in ('A', 'B', 'C', 'S', 'W')),
  al_subject_2 text not null,
  al_grade_2 text not null check (al_grade_2 in ('A', 'B', 'C', 'S', 'W')),
  al_subject_3 text not null,
  al_grade_3 text not null check (al_grade_3 in ('A', 'B', 'C', 'S', 'W')),
  al_year integer not null check (al_year >= 1950),
  age integer not null check (age between 16 and 100),
  whatsapp_number text not null,
  nic_number text not null,
  nvq_levels integer[] not null default '{}'
    check (nvq_levels <@ array[1, 2, 3, 4, 5, 6, 7]),
  has_diploma boolean not null default false,
  has_degree boolean not null default false,
  work_experience text,
  status text not null default 'NEW',
  created_at timestamptz not null default now()
);

alter table public.form_info_submissions enable row level security;

create policy "anon can insert form information"
on public.form_info_submissions
for insert
to anon
with check (true);
```

The form validates the A/L year against the current year in the browser. The database keeps the lower-bound constraint so future submissions do not require a schema update each year.

## Excel export

Open `/export-submissions`, enter the configured export password, and select **Download Excel**. The workbook contains all applicant, A/L, qualification, work-experience, status, and timestamp fields.

The export query also needs read access to `form_info_submissions`. Configure that access in Supabase for the intended trusted role. A browser-side password only hides the page controls; it is not a replacement for secure authentication or a restrictive database policy.

## Commands

- `npm run dev` — development server
- `npm run lint` — ESLint checks
- `npm run build` — production build
