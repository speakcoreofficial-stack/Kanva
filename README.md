# Kanvas — Canva-style Design Studio

An **offline design editor** built with plain HTML/CSS/JS and [Fabric.js](https://fabricjs.com/) (bundled in `vendor/`).
No build step, no account, no internet connection. Just open it and start designing.

- **Live demo:** https://kanva-studio.vercel.app/
- **Mirror:** https://speakcoreofficial-stack.github.io/Kanva/
- **Repository:** https://github.com/speakcoreofficial-stack/Kanva

## Download & use (no npm, no build)

1. On GitHub, click **Code → Download ZIP**.
2. Extract the ZIP.
3. Double-click `index.html` — that's it.

No `npm install`, build step, server or internet connection is required. Fabric.js is already bundled in `vendor/fabric.min.js`. If you want a local server (for PWA/mobile testing), run `serve.bat`.

### Using it on your phone

- **Android:** extract the ZIP, then tap `index.html` and open it with Chrome. You can also use the GitHub Pages link.
- **iPhone / iPad:** extract the ZIP in the Files app, then open `index.html` in Safari. You can also use the Pages link.
- Use **Add to Home Screen** from the browser menu — thanks to `manifest.webmanifest` it opens like an app.
- Everything runs on the device; designs are saved in the browser's `localStorage`.

![Kanvas home screen — search, categories and colorful template cards](docs/home.png)

![Kanvas editor](docs/preview.png)

![Template gallery — 60 templates across 9 categories](docs/templates.png)

![Multi-page editing — pages panel, thumbnails and page bar](docs/pages.png)

![Object animations, duration/delay and page transitions](docs/animations.png)

![Project history — automatic and manual versions with thumbnails](docs/history.png)

![Download as PNG, JPG, PDF, PPTX or WebM video](docs/export.png)

---

## How to run

**Simplest:** double-click `index.html`. That's it.

**Local server (recommended for PWA/mobile testing):**

```bat
serve.bat
```

Or manually:

```bash
python -m http.server 5173
# then open http://localhost:5173/
```

> No internet is needed, not even the first time — Fabric.js is already bundled in `vendor/fabric.min.js`.
> Fonts are system fonts, so they render the same offline.

---

## Features

### Theme
- Brand palette: black `#0A0A0A`, ocean blue `#007BA7`, hot pink `#FF2D95` — every token lives in `:root` in `css/style.css`, so changing them in one place updates the whole app

### Home screen (Canva-style)
- **Left icon rail** — Create, Home, Projects, Templates, More; bottom rail on mobile
- **Gradient hero** — “What will you Kanvas today?”, Home/Templates pills and a large search box
- **Category chips** — Video, Business, Social media, Education; clicking one filters the 60-template grid
- **Explore templates** — colorful horizontal cards (Invoice, Document, Landscape Video, YouTube Shorts, Poster, Presentation, Instagram Post, Story, Logo, Link in Bio)
- **Inspired by your designs** — 4 curated picks, one click to the editor
- **All templates grid** — 60 cards with lazy thumbnails, live search (name/category/theme) and a count
- **Resume banner** — shows a “Pick up where you left off” card when an autosave exists
- **View switching** — open a template or a blank design from home; the home icon at the top-left of the editor takes you back. `?demo=<id>` or `?editor=1` opens the editor directly

### Canvas & pages
- **Multi-page documents** — after opening any template, use **+ Add page** for a new page, **Duplicate** to copy one, and page thumbnails to switch. Each page has its own size, background, content and undo history
- Page bar below the canvas: previous/next arrows, a `2 / 3` counter, quick **Add page**; the Pages tab shows live thumbnails and delete
- **36 page presets** — Instagram Post/Portrait/Story/Reel, Facebook Post/Story, X Post, LinkedIn Post, Pinterest Pin, WhatsApp Status, YouTube Thumbnail/Shorts/Banner, TikTok, Twitch, Podcast Cover, Presentation 16:9 & 4:3, A4 (portrait/landscape), US Letter, Resume, Letterhead, Logo, Album Cover, Poster, Flyer, Menu, Business Card, Invitation, Book Cover, Email Header, Web Banner, Square Ad, LinkedIn/X Banner
- **12 aspect ratios** — 1:1, 4:5, 9:16, 3:4, 2:3, 1:2, 4:3, 3:2, 16:9, 2:1, 5:4, 21:9. The ratio picker is in the resize modal; the current ratio appears in the page panel, the size dropdown and on every template card
- Custom page size (40–6000 px) — resize without losing your design
- Zoom in/out, Fit to screen, Ctrl+wheel zoom
- Center snapping with pink guides, arrow-key nudge (Shift = 10px)

![Aspect ratio picker](docs/ratios.png)

### Design tools
- **60 templates in 9 categories** — Instagram (13), Video (6), Marketing (9), Events (7), Business (7), Food (6), Education (4), Personal (3), Banner (5)
  - Reels/Shorts/Story covers, Instagram posts & carousels, YouTube thumbnail + channel banner, TikTok cover, podcast cover, flash sale, promo code, webinar, app launch, course, giveaway, concert, workshop, conference, birthday, wedding, baby shower, resume, letterhead, logo, LinkedIn/X banner, menu, recipe, bakery promo, class schedule, study notes, book cover, playlist, email/web banners and more
  - Category chips + lazy-loaded thumbnails (fast even with 60 templates)
- **Elements** — 12 shapes (rect, rounded, circle, triangle, line, arrow, star, heart, bubble, diamond, ring, arch) + 46 stickers
- **Text** — heading / subheading / body, inline editing (double-click), 11 fonts, bold/italic/underline, alignment, line-height, outline, shadow
- **Uploads** — drag and drop, paste (Ctrl+V), or a file picker; automatically compressed up to 1600px
- **Background remover** — select any image and click **Remove** in the Design panel. An offline corner-colour flood fill (with a tolerance slider) removes flat backgrounds; **Restore** brings the original back. No AI, no API
- **Background** — 16 colors, 12 gradients, transparent, custom hex
- **Layers** — reorder, hide/show, lock/unlock, select
- **Animate** — an entrance preset for every object (fade, slide up/down/left/right, zoom, pop, rotate), with duration and delay; a transition for every page (fade/slide/zoom). **Preview** inside the editor, **Present** for full animated playback

### Versions & history
- **Auto snapshots** — at session start, when leaving the editor, before applying a template or a blank design, and every 5 minutes
- **Manual versions** — “Save version” takes a snapshot at any time, with thumbnails, page count, size and timestamp
- **Restore / delete / clear** — restore any version (the current state is auto-saved first). Up to 12 versions / ~1.5 MB in localStorage; large designs trim older versions
- The **Projects** button in the home rail opens this versions modal

### Objects
- Drag, resize (corner handles), rotate, opacity, flip
- Fill color, stroke/outline, corner radius, image corner radius, shadow
- Align to page (6 directions), order (front/forward/backward/back)

### Files
- **Download** — five formats, all offline:
  - **PNG / JPG** at 1×/2×/3×, transparent PNG (current page)
  - **PDF** — multi-page, one JPEG per page, print-ready (Standard/High quality)
  - **PPTX** — a real OOXML slideshow, one image per slide, opens in PowerPoint/Keynote/LibreOffice
  - **Video** — WebM (VP9/VP8) via `canvas.captureStream()` + `MediaRecorder`, 720p/1080p, per-page duration, object animations included
- **Save / Open** a project as `.kanvas.json` — the v2 format stores all pages, transitions and animations; older v1 files still open
- **Present** fullscreen preview — navigate pages with arrows/Page Up/Down; object animations and page transitions play live
- **Autosave** — all pages come back even after closing the browser
- **Demo links** — `?demo=sale`, `?demo=quote`, `?demo=pitch`, `?demo=menu`, `?demo=festival`, `?demo=card`, `?demo=thumb`, `?demo=reel-tips`, `?demo=story-sale`, `?demo=yt-banner`, `?demo=yt-shorts`, `?demo=resume`, `?demo=podcast`, `?demo=wedding` … (any template id works)

### AI (optional — bring your own key)
- **Bring your own key** — Google Gemini, Groq, OpenRouter, Ollama (local) or any OpenAI-compatible endpoint
- The key stays in this browser's `localStorage`; it never reaches the repository and is never included in autosave or exports. Use **Clear key** to remove it
- **Caption** — a short social caption for the design
- **Design ideas** — 3 quick layout ideas
- **Palette** — a 5-color palette; click a swatch to apply it as the page background
- **Rewrite text** — make the selected text clearer and more engaging
- The Test button checks the connection; wrong key / rate limit / network errors are reported clearly
- AI is **optional** — without a key the app runs fully offline and makes no network calls

![AI panel — provider, key, model and actions](docs/ai.png)

### Mobile
- Responsive layout: bottom navigation, bottom-sheet panels, touch drag/resize
- `manifest.webmanifest` + Apple meta tags — “Add to Home Screen” makes it feel like an app

---

## Roadmap — coming soon 🚧

These features are **not** in the app yet; they are planned for upcoming versions:

| Feature | Status | What's coming |
|---|---|---|
| **MCP support** | 🔜 Coming soon | Connect Kanvas to the [Model Context Protocol](https://modelcontextprotocol.io) — build designs, generate pages and automate templates from Claude, Codex or any MCP client |
| **Video editing** | 🔜 Coming soon | Timeline editor — clips, trim/split, audio track, captions and transitions; export to MP4 |
| **AI model** | 🟡 Early access | Bring-your-own-key AI (caption, ideas, palette, rewrite) is live; an on-device model — smart background removal for complex photos, text-to-design and auto-layout — is still to come |

> **What exists today:** the core app is 100% offline — no key, no network. AI is **optional**: add your own key to enable caption/ideas/palette/rewrite; otherwise nothing touches the network. The background remover uses a classic flood fill, and video export produces WebM via `MediaRecorder`.

Want to give feedback on the roadmap? Open an issue or start a discussion in the repository.

---

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + Z` / `Ctrl + Shift + Z` | Undo / Redo (current page) |
| `Ctrl + D` | Duplicate |
| `Ctrl + S` | Save project (.json, all pages) |
| `Ctrl + A` | Select all |
| `Delete` / `Backspace` | Delete selection |
| Arrow keys | 1px nudge (`Shift` = 10px) |
| `Page Up` / `Page Down` | Previous / next page |
| `←` / `→` in Present | Previous / next page |
| `Ctrl + mouse wheel` | Zoom |
| `Esc` | Deselect / close dialog |
| Double-click text | Edit text |

---

## Project structure

```
canva rea/
├─ index.html              app shell (home + editor)
├─ css/
│  ├─ style.css            editor UI (desktop + mobile)
│  └─ home.css             Canva-style home screen
├─ js/
│  ├─ data.js              helpers, icons, presets, aspect ratios, shapes, gradients
│  ├─ templates.js         60 template definitions + lazy thumbnails
│  ├─ editor.js            Fabric canvas, pages, history, snapping, export, save/load
│  ├─ panels.js            rail, templates/pages/elements/text/uploads/bg/layers
│  ├─ props.js             right "Design" panel + background remover controls
│  ├─ home.js              home view, search/filter, view switching
│  ├─ features.js          animations, history, PDF/PPTX/video export, background remover
│  ├─ ai.js                optional AI (BYO key): Gemini/Groq/OpenRouter/Ollama, caption/ideas/palette
│  └─ ui.js                toolbar, dialogs, keyboard, init
├─ vendor/fabric.min.js    Fabric.js 5.3 (offline)
├─ icon.svg                app icon
├─ manifest.webmanifest    PWA manifest
├─ serve.bat               local server
└─ docs/
   ├─ home.png             home screen screenshot
   ├─ preview.png          editor screenshot
   ├─ templates.png        template gallery screenshot
   ├─ ratios.png           aspect ratio picker screenshot
   ├─ pages.png            multi-page editing screenshot
   ├─ animations.png       animation panel screenshot
   ├─ history.png          version history screenshot
   ├─ ai.png               AI panel screenshot
   └─ export.png           export dialog screenshot
```

---

## Building a mobile app (next step)

The design is already mobile-ready, so a native wrapper can be built directly with **Capacitor**:

```bash
npm init -y
npm i @capacitor/core @capacitor/cli
npx cap init Kanvas com.example.kanvas --web-dir=www
npm i @capacitor/android
npx cap add android
```

Then copy `index.html`, `css/`, `js/` and `vendor/` into a `www/` folder and run:

```bash
npx cap sync android
npx cap open android
```

Native extras to add next:
- photo import from the share sheet (Capacitor Camera / Filesystem)
- export to the gallery (`Filesystem.writeFile` + Share)
- haptics, splash screen, app icon
- signing for the Play Store

---

## Notes / limitations

- Undo history goes up to 40 steps (large base64 images can eat memory — uploads are auto-compressed).
- Autosave and version history live in the browser's `localStorage`; very large designs can fill the quota (which is why saving a `.json` with "Save project" is the safest option). History trims to ~12 versions / 1.5 MB.
- The background remover works best on flat, corner-touching backgrounds (product shots, logos, plain studio backgrounds). There is no AI model for complex photo backgrounds — deliberate, to stay offline.
- Video export records in real time (a 3s page = 3s of recording); keep the tab visible while exporting. Chrome/Edge support is best (WebM VP9); Safari falls back to VP8.
- PDF pages are JPEG images (no selectable text); PPTX slides are images too, so the layout looks the same everywhere.
- Templates use system fonts (Impact, Georgia, Arial) so they render offline; another device may show a slightly different font.
- Templates are photo-free (type + shapes + gradients) to keep the app offline; to add photos, upload your own image and place it over a shape.
- Adding a new template is easy: push an object into `js/templates.js` — `{ id, name, cat, w, h, bg, make }` — and the thumbnail and category filter are generated automatically.
- The AI key is stored as plain text in `localStorage` (client-side apps cannot do better). Do not save a key on a shared/public computer; use **Clear key** to remove it. AI features need internet — without a key the app stays offline.
- AI providers are called directly from the browser, so CORS support is required: Gemini, Groq, OpenRouter and Ollama work; the OpenAI API needs a proxy. Free-tier limits depend on the provider.

---

## License

MIT — see [LICENSE](LICENSE). Free to use, modify, share, and use in commercial projects.
