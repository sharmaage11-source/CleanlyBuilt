-- ============================================================
-- CleanlyBuilt Studio — Full-Stack PostgreSQL Schema (Supabase)
-- Paste & run this entire script once in Supabase -> SQL Editor
-- ============================================================

-- 1. Portfolio Projects Table (Organized by Category Heads)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('saas', 'ecommerce', 'business', 'branding')),
  badge text not null default 'Live Project',
  gradient text not null default 'linear-gradient(135deg, #16a34a, #064e3b)',
  description text not null,
  tags text[] not null default '{}',
  live_url text default '',
  cta_label text not null default 'Visit Live Site →',
  display_order int not null default 10,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Client Inquiries / CRM Table
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  business text not null,
  phone text not null,
  email text default '',
  service text not null,
  notes text default '',
  status text not null default 'New' check (status in ('New', 'Contacted', 'Proposal Sent', '50% Paid', 'Delivered', 'Lost')),
  deal_value int not null default 0,
  internal_notes text default '',
  created_at timestamptz not null default now()
);

-- 3. Enable Row Level Security (RLS)
alter table public.projects enable row level security;
alter table public.inquiries enable row level security;

-- Public visitors can READ published portfolio projects
drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects for select
  using (is_published = true);

-- Logged-in Admin (authenticated user) can manage ALL projects
drop policy if exists "Admin full access on projects" on public.projects;
create policy "Admin full access on projects"
  on public.projects for all
  to authenticated
  using (true)
  with check (true);

-- Public visitors can INSERT new client inquiries (contact form)
drop policy if exists "Public can submit inquiries" on public.inquiries;
create policy "Public can submit inquiries"
  on public.inquiries for insert
  to anon, authenticated
  with check (true);

-- ONLY logged-in Admin can READ, UPDATE, or DELETE client inquiries
drop policy if exists "Admin full access on inquiries" on public.inquiries;
create policy "Admin full access on inquiries"
  on public.inquiries for all
  to authenticated
  using (true)
  with check (true);

-- 4. Seed Initial Portfolio Projects (safe to run once)
insert into public.projects (title, category, badge, gradient, description, tags, live_url, cta_label, display_order)
select * from (values
  (
    'ShopLink India',
    'saas',
    'SaaS & Tech • Live',
    'linear-gradient(135deg, #16a34a, #064e3b)',
    'Interactive 1-minute WhatsApp & Direct UPI storefront demo platform built for Indian Instagram sellers with live cart & checkout preview.',
    array['Interactive Demo', 'Mobile-First', 'UPI & WhatsApp'],
    'https://shoplink-india.netlify.app',
    'Visit Live Site →',
    1
  ),
  (
    'ShopLink Brand & Reels',
    'branding',
    'Branding & Motion • Live',
    'linear-gradient(135deg, #ea580c, #7c2d12)',
    'Complete startup identity including custom vector icon logo, square social launch kit, and 1080x1920 animated HD product Reels.',
    array['Logo Design', 'Social Launch Kit', 'HD Motion Reels'],
    'https://instagram.com/shoplink.stores',
    'View Instagram Brand →',
    2
  ),
  (
    'E-Commerce Platform',
    'ecommerce',
    'E-Commerce • Launching Soon',
    'linear-gradient(135deg, #18181b, #3f3f46)',
    'Full-stack online retail storefront with responsive product catalog, shopping cart, and modern checkout flow.',
    array['React', 'Full-Stack', 'E-Commerce'],
    '',
    'Case Study Coming Soon',
    3
  )
) as seed(title, category, badge, gradient, description, tags, live_url, cta_label, display_order)
where not exists (select 1 from public.projects limit 1);
