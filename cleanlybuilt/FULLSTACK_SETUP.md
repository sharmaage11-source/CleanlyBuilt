# CleanlyBuilt — 5-Minute Full-Stack Setup (Supabase Database + GitHub + Netlify)

Your agency site is now upgraded to a **full-stack application** with:
- **Real PostgreSQL Client Database** (`inquiries` table)
- **Live Portfolio CMS Database** (`projects` table — add/hide/delete websites by Category Head without editing code!)
- **Private Founder Admin Dashboard** (`/admin.html` — secure login, live revenue KPIs, deal pipeline status, 1-click WhatsApp follow-up, CSV export)
- **Zero-sleep ₹0 hosting** on Netlify + Supabase (never sleeps like Render free tier!)

---

## Part 1: Set Up Your Free Database on Supabase (3 Minutes — ₹0)

1. Go to **https://supabase.com** → sign in free (with GitHub or Google) → click **New Project**.
   - **Name:** `cleanlybuilt`
   - **Region:** `Mumbai (ap-south-1)` *(fastest in India!)*
   - Set any strong database password → click **Create new project** (takes ~60 seconds).

2. **Create Tables & Security Policies (1-Click):**
   - In the left menu of Supabase, click **SQL Editor → + New query**.
   - Open **`supabase-schema.sql`** from this folder, copy everything, paste it into Supabase SQL Editor, and click **Run**.
   - You should see `Success. No rows returned` (your `projects` & `inquiries` tables + Row-Level Security + starter projects are live!).

3. **Create Your Private Admin Login:**
   - In Supabase left menu, click **Authentication → Users → Add user → Create new user**.
   - Enter **your own email + strong password** (check *Auto Confirm User*) → click **Create user**.
   - *(Tip: Also turn OFF "Allow new users to sign up" under **Authentication → Sign In / Providers** so ONLY YOU can ever log into `/admin.html`!)*

4. **Connect Your Website (`config.js`):**
   - In Supabase left menu, click **Project Settings (gear icon) → Data API / API Keys**.
   - Copy your **Project URL** (`https://xxxxx.supabase.co`) and **anon / publishable key**.
   - Paste both into **`config.js`** inside `SUPABASE_URL` and `SUPABASE_ANON_KEY` (or paste them in chat and I’ll update `config.js` for you!).

---

## Part 2: Push to GitHub & Enable Netlify Auto-Deploy (2 Minutes — ₹0)

1. Go to **https://github.com/new** → create a new repository named **`cleanlybuilt`** (keep it Public or Private — do NOT check "Add README").
2. Open PowerShell inside `C:\Users\Nikhil Sharma\Desktop\cleanlybuilt` and run:
   ```powershell
   git init
   git add .
   git commit -m "Initial CleanlyBuilt full-stack agency site"
   git branch -M main
   git remote add origin https://github.com/YOUR_GITHUB_USERNAME/cleanlybuilt.git
   git push -u origin main
   ```
3. **Connect GitHub to Netlify (Auto-Deploy Forever!):**
   - Open your **`cleanlybuilt`** project on Netlify → **Project configuration → Build & deploy → Link repository → GitHub → `cleanlybuilt`**.
   - Leave Build command empty and Publish directory as `.` → click **Save**.
   - From now on, every time you `git push`, `https://cleanlybuilt.netlify.app` (and `cleanlybuilt.in`) updates automatically in 10 seconds!

---

## Part 3: Test Your Live Admin Panel!
1. Open **`https://cleanlybuilt.netlify.app/admin.html`** (or double-click `admin.html` locally).
2. Log in with the email & password you created in Supabase.
3. Submit a test inquiry on your homepage → watch it appear live in your **Client Inquiries CRM**!
4. Click **Portfolio Websites CMS** → add any new website under *SaaS / E-Commerce / Business / Branding* → refresh your homepage and watch it appear live!
