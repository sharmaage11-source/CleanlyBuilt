# CleanlyBuilt Studio — Launch, Domain & First-Client Playbook

Folder location: `C:\Users\Nikhil Sharma\Desktop\cleanlybuilt`

---

## Step 1: Connect Formspree (Takes 2 Minutes — Free)
1. Open **https://formspree.io** → click **+ New Form** → name it `CleanlyBuilt Inquiries`.
2. Copy the new form endpoint URL (e.g., `https://formspree.io/f/xxxxxxxx`).
3. Open `app.js` and paste it on line 11 inside `FORMSPREE_ENDPOINT`:
   ```js
   FORMSPREE_ENDPOINT: "https://formspree.io/f/xxxxxxxx"
   ```
   *(Your WhatsApp number `918744882317` is already pre-configured!)*

---

## Step 2: Deploy Free on Netlify + Connect `cleanlybuilt.in`
1. Open **https://app.netlify.com/drop** (logged into your Netlify account).
2. Drag and drop the entire **`cleanlybuilt`** folder from your Desktop.
3. Click **Share → Public** (scroll down and save!) so anyone can visit without login.
4. Rename the free site to `cleanlybuilt` (`https://cleanlybuilt.netlify.app`).

### Connecting Your Custom `cleanlybuilt.in` Domain (When You Buy It on GoDaddy / Hostinger)
1. In Netlify → open your `cleanlybuilt` project → **Domain management → Add a domain** → enter `cleanlybuilt.in`.
2. In your **GoDaddy / Hostinger DNS settings**, add these 2 records:
   - **A Record:** Name = `@` | Value = `75.2.60.5`
   - **CNAME Record:** Name = `www` | Value = `cleanlybuilt.netlify.app`
3. Wait 10–15 minutes — Netlify automatically activates free HTTPS (`https://cleanlybuilt.in`)!

---

## Step 3: Adding Your New Websites to Portfolio Later (Takes 10 Seconds!)
All portfolio items live cleanly inside **`portfolio.js`**.
Whenever you finish your next website (or want to add `Baskea`), simply add a new item inside `PORTFOLIO_PROJECTS` with its category (`"saas"`, `"ecommerce"`, `"business"`, or `"branding"`) and live URL—or paste the links in chat and I’ll update `portfolio.js` for you!

---

## Step 4: How to Land Your First Paying Clients (₹0 Budget)

### 1. Fiverr Free Profile (Zero Cost — Clients Searching Daily!)
Create a free seller profile on **https://www.fiverr.com** with 2 focused gigs:
- **Gig 1:** *"I will design a fast, modern 1-page business or startup website in 48 hours"* (Starting \$45–\$80)
- **Gig 2:** *"I will build a WhatsApp & UPI catalog store website for your small business"* (Starting \$40–\$75)
- Use screenshots of **CleanlyBuilt** and **ShopLink** as your live portfolio samples!

### 2. Upwork "Free Homepage Preview" Cheat Code
- Filter for fresh web design jobs posted in the last 30–60 minutes.
- Build a quick 1-section sample of **their** homepage with me in 10 minutes, drop it free on Netlify, and send the preview link in your proposal—beats 50 generic copy-paste bidders!

### 3. Google Maps Local Businesses (Fastest Cash in India: ₹10,000–₹25,000)
- Search Google Maps in your city for **Dentists, Skin Clinics, Interior Designers, Architects, Gyms, Coaching Institutes, Travel Agencies** with **50+ reviews** and **NO website** (or an ugly mobile site).
- Call or visit 10/week and offer: *"I run CleanlyBuilt Studio—I can make a free sample homepage preview for your clinic first. Pay only if you love it!"*

### Golden Agency Payment Rule
Always take **50% advance** via UPI/bank transfer before building the full site, and the remaining **50% before connecting their final custom domain**. Never deliver full final files without the advance!


