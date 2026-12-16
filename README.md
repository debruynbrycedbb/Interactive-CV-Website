# Interactive CV — Bryce de Bruyn

My interactive CV, live at https://bdbexperience.site. The home page is a reel of eight slides (About me, Journey, Experience, Websites, Photography, Social Media, EasyA, Volunteering); each slide opens its own page.

Plain HTML, CSS and JavaScript — no build step. View it through any static server or on GitHub Pages.

## Files

- `index.html` — the text of every page
- `slider.js` — the reel and the page changes. Slide order, titles, texts and colours are in the list `S` at the top
- `pages.js` — the journey map (countries and dates in `STOPS`) and the TikTok dot chart
- `styles.css` — design
- `consent.js` — cookie banner and Google Analytics 4 (Google tag `GTM-M8CN4MBB`, Consent Mode v2). The tag always loads with cookies off (anonymous, cookieless pings); "Accept" turns analytics cookies on, "Only essential" keeps them off. The choice is kept for 6 months; "Cookie settings" in the footer reopens the banner. Opening a section sends its own page view (`/experience`, `/journey`, …) from `slider.js`.
- `privacy.html` — privacy & cookie statement
- `assets/slides/` — reel pictures (1600 × 1000 px), `assets/photos/`, `assets/sites/` (website screenshots), `assets/logos/`
- `assets/og-image.jpg` — preview picture when the link is shared
- `assets/Bryce_de_Bruyn_CV.pdf` — the file behind "Download my CV"
- `assets/vendor/` — D3, TopoJSON and the world maps

Not used since the December 2026 redesign: `script.js`, `assets/headshot.jpg`, `assets/easya-logo.png`, `assets/vendor/countries-110m.json`.

## Cache busting

`styles.css`, `slider.js`, `pages.js` and `consent.js` are loaded with `?v=22` in `index.html` and `privacy.html`. Raise the number on every release.
