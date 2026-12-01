# Flood Flow — Lipa City landing page

Single-page site for Flood Flow, a flood monitoring and community reporting system for Lipa City, supported by CDRRMO Lipa City.
Built with React 18, Vite 5, Tailwind CSS 3 and lucide-react icons.

## Run it

```bash
npm install
npm run dev            # local dev server at http://localhost:5173
npm run build          # production build in dist/
npm run build:single   # one self-contained HTML file in dist-single/index.html
```

Run `npm run build:single` to get one self-contained HTML file you can open in any browser.

## Structure

```
src/
  App.jsx                    page composition (section order)
  index.css                  Tailwind layers + shared component classes (.btn-primary, .card, .glass ...)
  data/floodData.js          SAMPLE zones, alerts, closures, reports — replace with live data
  components/
    Navbar.jsx               sticky nav, active-section highlight, mobile menu
    Hero.jsx  Waves.jsx      hero with animated wave band and live map preview
    LipaMap.jsx              stylized SVG map of Lipa City (zones, roads, closures, alerts)
    FloodMap.jsx  Toggle.jsx Live Flood Map section: legend, alert banner, closure toggle, details card, zoom
    Features.jsx             4 feature cards
    HowItWorks.jsx           4-step process
    Reports.jsx FloodScene.jsx  community reports gallery with Verified / Under Review filter
    SubmitReport.jsx         report form (front-end only)
    About.jsx                about + team cards
    Footer.jsx               hotline strip, contact, links
    FloatingReportButton.jsx mobile-only floating "Submit Report" button
```

Brand colors live in `tailwind.config.js` (`navy-900` = #0A1F44, `teal-500` = #00C2CB, plus `zone.low/medium/high`).

## Placeholders to replace before launch

- **CDRRMO hotline, office address, email** in `Footer.jsx` are marked "Placeholder" (`(043) XXX-XXXX`, `[address to be confirmed]`). 911 is the real Philippine national emergency number.
- **Map**: `LipaMap.jsx` is an illustrative drawing, not to scale. Zone levels, alerts, and closures in `floodData.js` are sample data. Swap in a real map (e.g. Leaflet/MapLibre with official hazard layers) when data is available.
- **Report photos** are SVG placeholder scenes (`FloodScene.jsx`) — replace with real uploaded images.
- **Team** names/roles/photos in `About.jsx`.
- **Submit form** does not send anything yet: wire `onSubmit` in `SubmitReport.jsx` to the reports API.
- Privacy Policy / Terms of Use links point to `#privacy` / `#terms`.
