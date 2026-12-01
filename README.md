# Flood Flow — Lipa City

Flood monitoring and community reporting for Lipa City, supported by CDRRMO Lipa City.
Built with React 18, Vite 5, Tailwind CSS 3, React Router 6 and lucide-react icons.

## Run it on your computer

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install      # first time, and whenever package.json changes
npm run dev      # then open the address it prints, usually http://localhost:5173
```

Stop the dev server with **Ctrl+C**. To get the latest code: `git pull`, then `npm install`, then `npm run dev`.

```bash
npm run build          # production build in dist/
npm run build:single   # one self-contained HTML file in dist-single/index.html
```

## Demo accounts

| Role  | Email                     | Password |
|-------|---------------------------|----------|
| Admin | `admin@floodflow.demo`    | `admin123` |
| User  | `resident@floodflow.demo` | `user123`  |

Two more sample residents exist (`ana@floodflow.demo`, `jose@floodflow.demo`, password `user123`). You can also register new accounts.

**Try the real-time notifications:** log in as the admin in one browser tab and as the resident in another tab. Submit a report as the resident and the admin's bell updates immediately; approve or reject it as the admin and the resident is notified. Each tab keeps its own login.

## How it works

**User side** (light, public site, top navigation): Home, Live Map, Community Reports (approved reports only), Submit Report, My Reports, Login / Register.

**Admin side** (`/#/admin`, dark dashboard with left sidebar, admins only): Dashboard overview, All Reports (Approve / Reject / Mark as Under Review, notes to the reporter), Alerts, Road Closures, Users, Settings, Notification Center.

**Report statuses:** Pending → Under Review → Approved or Rejected. Only Approved reports are shown publicly, with a "Verified by CDRRMO" badge.

**Notifications:**
- Admins: "New flood report submitted in [Location]" for every new report. Clicking opens that report for review.
- Users: "Your report is now Under Review / has been Approved / has been Rejected", plus "New verified flood report in [Location]" when someone else's report is approved, and new official alerts.
- Red unread badge on the bell, mark as read, pop-up toasts.

## Demo storage — important

There is no backend yet. Accounts, reports, photos and notifications are saved in **your browser's localStorage**, so:
- data is per browser and per computer, and other people can't see it;
- the password check runs in the browser and is **not real security**;
- photos are shrunk to fit, but storage holds only a few MB;
- Admin › Settings › **Reset demo data** restores the sample data.

Before launch, replace `src/context/StoreContext.jsx` with calls to a real API (with server-side auth and roles) and push notifications. The component code doesn't need to change much: everything goes through `useStore()`.

## Structure

```
src/
  App.jsx                       routes (public + /admin)
  context/StoreContext.jsx      demo data store: auth, reports, alerts, closures, notifications
  data/floodData.js             map geometry, status / severity labels and colors
  data/seed.js                  demo accounts and sample data
  layouts/PublicLayout.jsx      user-side shell (navbar, footer, toasts)
  layouts/AdminLayout.jsx       admin shell (dark sidebar, top bar with bell)
  pages/                        Home, Map, Community Reports, Submit Report, My Reports, Login/Register, policies
  pages/admin/                  Overview, All Reports (+ review drawer), Alerts, Road Closures, Users, Settings, Notifications
  components/                   Navbar, NotificationBell, Toasts, LipaMap, MapPicker, badges, report cards...
  lib/                          geolocation, image compression, storage, formatting
```

The site uses hash URLs (`/#/map`, `/#/admin`) so it works on any static host without extra server setup.

## Placeholders to replace before launch

- CDRRMO hotline, office address and email in `Footer.jsx` (marked "Placeholder"). 911 is the real national emergency number.
- The map in `LipaMap.jsx` is an illustrative drawing, not to scale; zone levels are sample data.
- Sample report photos are drawn scenes (`FloodScene.jsx`); real uploads show the actual photo.
- Team section in `About.jsx`, and the Privacy Policy / Terms text in `pages/PolicyPage.jsx`.
- Street names for "Use my location" come from OpenStreetMap Nominatim; use a geocoder with a usage agreement for production.
