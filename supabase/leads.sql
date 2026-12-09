-- Website leads for aimissoula. DRAFT: not applied anywhere. Run it by hand in the chosen
-- Supabase project, then set LEAD_STORE_URL / LEAD_STORE_KEY / LEAD_STORE_ENABLED=true
-- on the Vercel Production environment only.
create table if not exists public.website_leads (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name       text not null,
  email      text not null,
  phone      text,
  business   text,
  message    text,
  source     text not null default 'contact'
);

-- Service-role writes only. No public policies, so the anon key cannot read or write.
alter table public.website_leads enable row level security;
