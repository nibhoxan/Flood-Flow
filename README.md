# Flood Flow — Lipa City

Flood monitoring and community reporting for Lipa City, supported by CDRRMO Lipa City.
Built with React 18, Vite 5, Tailwind CSS 3, React Router 6 and lucide-react icons.

## What you need

- **Node.js 22 or newer** from [nodejs.org](https://nodejs.org) (the "LTS" installer is fine).
- A free **Supabase** account at [supabase.com](https://supabase.com). It holds the accounts, reports, photos and notifications.
- For going live, one of: a free **Wasmer** account at [wasmer.io](https://wasmer.io), or **Docker Desktop** and a server to run it on.

## Set up the database (once)

1. Sign in at [supabase.com](https://supabase.com) and click **New project**. Pick a name and a database password (save it somewhere), and choose the region closest to the Philippines (e.g. Singapore).
2. When the project is ready, open **SQL Editor** › **New query**. Open `supabase/schema.sql` from this folder in Notepad, copy everything, paste it in, and click **Run**. You should see "Success".
3. Open **Project Settings** › **API**. Keep this page open for the next step.
4. In this project folder, copy `.env.example` to a new file named `.env` and fill in the two values:
   ```
   VITE_SUPABASE_URL=<Project URL>
   VITE_SUPABASE_ANON_KEY=<anon public key>
   ```
   The anon key is designed to be public. The database's security rules decide what each person can see or change.

## Run it on your computer

```bash
npm install      # first time, and whenever package.json changes
npm run dev      # then open the address it prints, usually http://localhost:5173
```

Stop it with **Ctrl+C**. To get the latest code: `git pull`, then `npm install`, then `npm run dev`.

## Create the first admin (once)

There are no built-in accounts or passwords.

1. On the website, click **Register** and sign up with the email you want to use as the admin.
2. In Supabase › **SQL Editor**, open `supabase/make-admin.sql`, put your email in it, and click **Run**.
3. Log out and log in again. You'll land on the Admin Dashboard.

After that, other admins can be added from **Admin › Users › Make admin** (they register first).

**Email confirmation:** Supabase sends a confirmation email to new sign-ups by default. In Supabase › **Authentication** › **URL Configuration**, set **Site URL** to your live address and add `http://localhost:5173` and your live address under **Redirect URLs**, so the link in the email opens your site. You can also turn confirmation off under **Authentication** › **Sign In / Providers** › **Email**.

## Put it online

The site is a static website that talks to Supabase directly, so either option works. Both use the keys from your `.env` file when building.

### Option A: Wasmer Edge

1. Install the Wasmer CLI. In **PowerShell**: `iwr https://win.wasmer.io -useb | iex`. Close and reopen PowerShell.
2. `wasmer login` (opens the browser to sign in).
3. In `wasmer.toml` and `app.yaml`, replace `YOUR-WASMER-USERNAME` with your Wasmer username.
4. `npm run build`
5. `wasmer deploy`. When it finishes it prints your live web address.

To update the live site later: `git pull`, `npm run build`, `wasmer deploy`.

### Option B: Docker

```bash
docker build -t flood-flow .
docker run -d -p 8080:80 --name flood-flow flood-flow
```

Open http://localhost:8080. The image is a small nginx web server with the built site inside, so it runs on any server or cloud service that accepts Docker images. To update: `git pull`, `docker rm -f flood-flow`, then the two commands above again.

## How it works

**User side** (light, public site, top navigation): Home, Live Map, Community Reports (approved reports only), Submit Report, My Reports, Login / Register.

**Admin side** (`/#/admin`, dark dashboard with left sidebar, admins only): Dashboard overview, All Reports (Approve / Reject / Mark as Under Review, notes to the reporter), Alerts, Road Closures, Users, Settings, Notification Center.

**Report statuses:** Pending → Under Review → Approved or Rejected. Only Approved reports are shown publicly, with a "Verified by CDRRMO" badge.

**Notifications** are created by the database itself (see the triggers in `supabase/schema.sql`) and arrive live through Supabase Realtime:
- Admins: "New flood report submitted in [Location]" for every new report. Clicking opens that report for review.
- Users: "Your report is now Under Review / has been Approved / has been Rejected", plus "New verified flood report in [Location]" when someone else's report is approved, and new official alerts.

**Security:** Row Level Security rules in the database make sure people can only see approved reports and their own, only admins can approve, post alerts, manage closures or change roles, and photos can only be uploaded to the uploader's own folder.

## Structure

```
src/
  App.jsx                       routes (public + /admin)
  context/StoreContext.jsx      loads data from Supabase, live updates, actions used by the pages
  lib/supabase.js               Supabase client (reads .env)
  data/floodData.js             map geometry, status / severity labels and colors
  layouts/PublicLayout.jsx      user-side shell (navbar, footer, toasts)
  layouts/AdminLayout.jsx       admin shell (dark sidebar, top bar with bell)
  pages/                        Home, Map, Community Reports, Submit Report, My Reports, Login/Register, policies
  pages/admin/                  Overview, All Reports (+ review drawer), Alerts, Road Closures, Users, Settings, Notifications
  components/                   Navbar, NotificationBell, Toasts, LipaMap, MapPicker, badges, report cards...
  lib/                          geolocation, image compression, formatting
supabase/schema.sql             database tables, security rules, notification triggers, photo bucket
supabase/make-admin.sql         one-time step to make the first admin
Dockerfile, deploy/nginx.conf   Docker image (build + nginx)
wasmer.toml, app.yaml           Wasmer Edge deploy config
```

The site uses hash URLs (`/#/map`, `/#/admin`) so it works on any static host without extra server setup.

## Placeholders to replace before launch

- CDRRMO hotline, office address and email in `Footer.jsx` (marked "Placeholder"). 911 is the real national emergency number.
- The map in `LipaMap.jsx` is an illustrative drawing, not to scale; zone levels are sample data.
- Reports without a photo show a drawn placeholder scene (`FloodScene.jsx`).
- The Privacy Policy / Terms text in `pages/PolicyPage.jsx`.
- Street names for "Use my location" come from OpenStreetMap Nominatim; use a geocoder with a usage agreement for production.
