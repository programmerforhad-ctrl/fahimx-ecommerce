# FahimX & Co. — E-commerce Website

Full-stack e-commerce site: Next.js 14 (App Router) + Supabase (database, auth, storage) + Tailwind CSS.
Theme: Black & White. Bangla/English toggle. Cash on Delivery only. Admin panel controls everything —
products, categories, orders, delivery charges per district, and site settings (logo, colors, contact info).

---

## 1. Supabase Setup

1. Go to your project: https://supabase.com/dashboard/project/paanljlfxogyiscqxpdd
2. Open **SQL Editor → New query**, paste the entire contents of `supabase/schema.sql`, and click **Run**.
   This creates every table, security rule, and seeds your 4 categories + starter delivery charges.
3. Go to **Storage** → **Create a new bucket** → name it exactly `product-images` → toggle **Public bucket** ON.
   (This is used for both product photos and your site logo.)

## 2. Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase project's URL and keys
(find them in Supabase → Settings → API):

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_publishable_key
SUPABASE_SERVICE_ROLE_KEY=your_secret_key
```

A ready-to-use `.env.local` with your actual keys is already included in this project folder —
you don't need to type them again locally. Just never commit that file (it's gitignored) and never
paste real keys into README, schema.sql, or any file that goes into GitHub.

⚠️ **Security note:** the secret key above must ONLY ever live in `.env.local` (already gitignored) and in
Vercel's environment variables dashboard — never in code you push to GitHub, never in any client-side file.
Since this key was shared in a chat, it's good practice to rotate it later from
**Supabase → Settings → API → Regenerate** once your store is live, then update it in Vercel.

## 3. Run Locally

```bash
npm install
npm run dev
```

Visit http://localhost:3000

## 4. Create Your Admin Account

1. Go to `/register` on your running site and sign up with:
   - Email: `Fahimbusiness.yt@gmail.com`
   - Your password
2. In Supabase → SQL Editor, run:
   ```sql
   update profiles set role = 'admin'
   where id = (select id from auth.users where email = 'Fahimbusiness.yt@gmail.com');
   ```
3. Log in again — you'll now see **Admin Panel** in the account menu (top right).

From the Admin Panel you can control **everything** without touching code again:
- **Products** — add/edit/delete, upload images directly, set colors/sizes/stock/price/discount
- **Categories** — add/remove categories
- **Orders** — view every order with customer details, update status (Pending → Processing → Shipped → Delivered → Cancelled)
- **Delivery Charges** — add/edit the charge per district; customers see this live at checkout
- **Site Settings** — company name, logo, theme colors, default language, phone/email/address, Facebook/Instagram/WhatsApp links, footer copyright text

**About your logo:** upload it directly from Admin Panel → Site Settings → Logo. This stores it in your
public `product-images` bucket with a permanent link. (Don't paste signed/token URLs into any file that
goes into GitHub — secret scanners will flag the embedded token and block your push, which is exactly
what happened earlier.)

## 5. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit — FahimX & Co. e-commerce"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

`.env.local` will NOT be pushed (it's in `.gitignore`) — that's correct and intentional.

## 6. Deploy on Vercel

1. Go to https://vercel.com → **Add New Project** → import your GitHub repo.
2. In **Environment Variables**, add the same 3 variables from step 2 above.
3. Click **Deploy**. You'll get a free URL like `fahimx.vercel.app`.
4. Every time you `git push`, Vercel redeploys automatically.

## Notes on What's Included vs. What You Add Later

- **Payment:** Cash on Delivery only, as requested. Online payment (bKash/Nagad/card) can be added later
  without disrupting anything else — the order flow already has a `payment_method` field ready for it.
- **Images:** Admin uploads go straight to Supabase Storage — no external image hosting needed.
- **Guest checkout:** fully supported — customers don't need an account to order.
- **Reviews:** any visitor can leave a rating + review on a product page (no login required, matching what
  you described — you can require login for this later by changing one policy in `schema.sql` if you prefer).
