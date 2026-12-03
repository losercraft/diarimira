# My Little Diary ♡
React + Vite + Supabase (DB, Auth, Storage), deployed on Cloudflare Pages. All data is loaded live from Supabase.

## 1. Supabase
1. Create a project at supabase.com.
2. **Authentication > Users > Add user**: create YOUR owner account (email + password). Turn off public sign-ups in Authentication > Providers > Email.
3. Open `supabase/schema.sql`, replace `YOUR_EMAIL` with that email, paste it all into **SQL Editor** and Run. This creates the tables, RLS (public = SELECT on published rows only; only your email can insert/update/delete) and the `diary` image bucket.
4. **Project Settings > API**: copy the Project URL and the `anon` key. Never use or paste the `service_role` key anywhere.

## 2. Run locally
```
npm install
cp .env.example .env     # fill in the two values
npm run dev
```
Go to `/admin`, log in, and add content from the dashboard.

## 3. Deploy to Cloudflare Pages
1. Push this folder to GitHub.
2. Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git.
3. Build command `npm run build`, output directory `dist`.
4. Add environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then deploy. `public/_redirects` makes page refreshes work.
5. In Supabase > Authentication > URL Configuration, add your `.pages.dev` URL as the Site URL.

## Notes
- Draft items (Published unchecked) are hidden from the public by RLS. Letters default to draft.
- A letter's "Open on" date only hides it in the UI; if it must be truly secret, keep it as draft until the date.
- Add a field: add a column in SQL and one line in `src/sections.js`.
