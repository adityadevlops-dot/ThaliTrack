# 🍛 ThaliTrack

**Nutrition tracking made for Indian food.**

Western calorie apps don't know what a thali is. ThaliTrack does — 48 Indian dishes with realistic calories, protein, carbs, fat and fibre per serving. Build your plate, watch your totals update live, and log your day with a photo.

**No login. No signup. No backend.** Everything runs in your browser and your data stays on your device.

**Live:** https://adityadevlops-dot.github.io/ThaliTrack/ · sample plate: https://adityadevlops-dot.github.io/ThaliTrack/#demo

![ThaliTrack hero — warm terracotta editorial layout with a steel thali](screenshots/hero.png)

## What it does

- 🍽️ **Build your thali** — add dishes with portion steppers; the steel tray updates instantly
- 🎯 **Live calorie ring** — set a daily goal (default 2,000 kcal), see your progress fill up
- 📊 **Macro breakdown** — protein / carbs / fat / fibre bars + a macro-split donut
- 💡 **Smart plate tips** — nudges you when protein or fibre is low, or when you've crossed your goal
- 📸 **Photo check-ins** — attach a meal photo (resized in-browser, saved locally — never uploaded)
- 📅 **History & streaks** — weekly bar chart, logged days list, average intake; survives refresh
- 🔍 **Search & filters** — search by name, filter by meal (Breakfast / Lunch / Dinner / Snacks & Sweets), veg-only, high-protein

![Thali tray with calorie ring, macro bars, donut and history](screenshots/thali.png)

<img src="screenshots/mobile.png" alt="ThaliTrack on a phone" width="300"/>

## Try it

Open `index.html` in any browser — zero build step, zero dependencies. Or serve it locally:

```bash
python -m http.server 5173
# → http://localhost:5173
```

Deploying is a drag-and-drop on any static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages).

**Shareable sample thali:** open the site with `#demo` at the end of the URL
(or press **“See a sample thali”**) to load a balanced 920 kcal plate.

## Under the hood

| | |
|---|---|
| Stack | Vanilla HTML + CSS + JavaScript (no framework, no build) |
| Fonts | Bricolage Grotesque + Inter (Google Fonts) |
| Data | 48-dish nutrition table in `js/foods.js`, 47 verified HD food photos in `assets/` |
| Storage | `localStorage` — thali, daily goal, history, compressed meal photo |
| Charts | Hand-built SVG rings/donut + CSS bar charts (no chart library) |
| Design | Warm cream / terracotta / saffron palette, grain texture, offset-ink shadows, zero blue, zero glassmorphism |

```
ThaliTrack/
├── index.html        # page structure: hero, menu, thali tray, history
├── css/style.css     # design system + responsive layout
├── js/foods.js       # Indian food database (per-serving nutrition)
├── js/app.js         # state, rendering, charts, photo check-in, localStorage
├── assets/           # HD food photos
├── screenshots/      # README previews
└── LICENSE
```

### Privacy
There is no server and no analytics. Your thali, goal, history and meal photo are stored only in your browser's `localStorage` and can be wiped anytime with **Clear thali / Clear history**.

### Nutrition disclaimer
Values are typical-serving estimates (IFCT-style figures) and vary with recipe, oil and portion size. ThaliTrack is not medical advice.

## Roadmap
- [ ] More dishes: regional thalis, street food, festival specials
- [ ] Water tracker + weight log
- [ ] Custom dish entry (add your own recipe)
- [ ] Installable PWA with offline cache
- [ ] Export weekly report as an image

## Photo credits
- `assets/food-1…35` (non-adjacent IDs): [Unsplash](https://unsplash.com/license) photos and CC-licensed photos from Wikimedia Commons and Flickr, found via [Openverse](https://openverse.org) (CC BY, CC BY-SA and public-domain sources).
- `assets/food-36…59`: dish-specific photos from Wikimedia Commons (CC BY, CC BY-SA and public domain). Originals retain their original licenses.
- All photos were resized/compressed for the web.

## License
Code: [MIT](LICENSE) · Photos retain their original licenses.
