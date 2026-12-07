# Kanvas — Canva-style Design Studio

Ek **offline design editor** — plain HTML/CSS/JS + [Fabric.js](https://fabricjs.com/) (local `vendor/` me).
Koi build step nahi, koi account nahi, koi internet nahi. Bas kholo aur design banao.

**Live demo:** https://kanva-studio.vercel.app/
**Mirror:** https://speakcoreofficial-stack.github.io/Kanva/
**Repo:** https://github.com/speakcoreofficial-stack/Kanva

## Download & use (no npm, no build)

1. GitHub par **Code → Download ZIP** dabao.
2. ZIP extract karo.
3. `index.html` double-click karo — bas.

Koi `npm install`, build step, server ya internet zaroori nahi. Fabric.js already `vendor/fabric.min.js` me hai. Local server chahiye to `serve.bat` chalao (PWA/mobile testing ke liye).

### Phone par use karna

- **Android:** ZIP extract karo → `index.html` par tap karke Chrome me kholo. Ya GitHub Pages ka live link use karo.
- **iPhone / iPad:** Files app me ZIP extract karo → `index.html` Safari me kholo. Ya Pages link use karo.
- Browser menu se **Add to Home Screen** karo — `manifest.webmanifest` ki wajah se app ki tarah khulta hai.
- Sab kuch device par chalta hai; designs browser ke `localStorage` me save hote hain.

![Kanvas home screen — search, categories and colorful template cards](docs/home.png)

![Kanvas editor](docs/preview.png)

![Template gallery — 60 templates across 9 categories](docs/templates.png)

![Multi-page editing — pages panel, thumbnails and page bar](docs/pages.png)

![Object animations, duration/delay and page transitions](docs/animations.png)

![Project history — automatic and manual versions with thumbnails](docs/history.png)

![Download as PNG, JPG, PDF, PPTX or WebM video](docs/export.png)

---

## Kaise chalayein

**Sabse simple:** `index.html` ko double-click karo. Bas.

**Local server (recommended, PWA/mobile testing ke liye):**

```bat
serve.bat
```

Ya manually:

```bash
python -m http.server 5173
# phir kholo http://localhost:5173/
```

> Internet sirf pehli baar nahi chahiye — Fabric.js already `vendor/fabric.min.js` me hai.
> Fonts system fonts hain, isliye offline bhi same dikhta hai.

---

## Features

### Theme
- Brand palette: black `#0A0A0A`, ocean blue `#007BA7`, hot pink `#FF2D95` — saare tokens `css/style.css` ke `:root` me hain, ek jagah badlo aur poora app badal jayega

### Home screen (Canva-style)
- **Left icon rail** — Create, Home, Projects, Templates, More; mobile par bottom rail
- **Gradient hero** — “What will you Kanvas today?”, Home/Templates pills aur bada search box
- **Category chips** — Video, Business, Social media, Education; click se 60-template grid filter hota hai
- **Explore templates** — colorful horizontal cards (Invoice, Document, Landscape Video, YouTube Shorts, Poster, Presentation, Instagram Post, Story, Logo, Link in Bio)
- **Inspired by your designs** — 4 curated picks, one click me editor
- **All templates grid** — 60 cards with lazy thumbnails, live search (name/category/theme) aur count
- **Resume banner** — autosave mile to “Pick up where you left off” card dikhta hai
- **View switching** — home se template kholo ya blank design banao; editor ke top-left home icon se wapas. `?demo=<id>` ya `?editor=1` se seedha editor khulta hai

### Canvas & pages
- **Multi-page documents** — koi bhi template kholne ke baad **+ Add page** se naya page, **Duplicate** se copy, page thumbnails se switch. Har page ka apna size, background, content aur undo history
- Page bar canvas ke neeche: prev/next arrows, `2 / 3` counter, quick **Add page**; Pages tab me live thumbnails + delete
- **36 page presets** — Instagram Post/Portrait/Story/Reel, Facebook Post/Story, X Post, LinkedIn Post, Pinterest Pin, WhatsApp Status, YouTube Thumbnail/Shorts/Banner, TikTok, Twitch, Podcast Cover, Presentation 16:9 & 4:3, A4 (portrait/landscape), US Letter, Resume, Letterhead, Logo, Album Cover, Poster, Flyer, Menu, Business Card, Invitation, Book Cover, Email Header, Web Banner, Square Ad, LinkedIn/X Banner
- **12 aspect ratios** — 1:1, 4:5, 9:16, 3:4, 2:3, 1:2, 4:3, 3:2, 16:9, 2:1, 5:4, 21:9. Ratio picker resize modal me; current ratio page panel, size dropdown aur har template card par dikhta hai
- Custom page size (40–6000 px), resize bina design khoye
- Zoom in/out, Fit-to-screen, Ctrl+wheel zoom
- Center snapping with pink guides, arrow-key nudge (Shift = 10px)

![Aspect ratio picker](docs/ratios.png)

### Design tools
- **60 templates in 9 categories** — Instagram (13), Video (6), Marketing (9), Events (7), Business (7), Food (6), Education (4), Personal (3), Banner (5)
  - Reels/Shorts/Story covers, Instagram posts & carousels, YouTube thumbnail + channel banner, TikTok cover, podcast cover, flash sale, promo code, webinar, app launch, course, giveaway, concert, workshop, conference, birthday, wedding, baby shower, resume, letterhead, logo, LinkedIn/X banner, menu, recipe, bakery promo, class schedule, study notes, book cover, playlist, email/web banners and more
  - Category chips + lazy-loaded thumbnails (fast even with 60 templates)
- **Elements** — 12 shapes (rect, rounded, circle, triangle, line, arrow, star, heart, bubble, diamond, ring, arch) + 46 stickers
- **Text** — heading / subheading / body, inline editing (double-click), 11 fonts, bold/italic/underline, alignment, line-height, outline, shadow
- **Uploads** — images drag-drop, paste (Ctrl+V), ya file picker se; 1600px tak auto-compress
- **Background remover** — koi bhi image select karke Design panel me **Remove** dabao. Offline corner-colour flood fill (tolerance slider ke saath) flat background hatata hai; **Restore** se original wapas. Koi AI/API nahi
- **Background** — 16 colors, 12 gradients, transparent, custom hex
- **Layers** — reorder, hide/show, lock/unlock, select
- **Animate** — har object par entrance preset (fade, slide up/down/left/right, zoom, pop, rotate), duration aur delay; har page ka transition (fade/slide/zoom). **Preview** se editor me, **Present** me poora animated playback

### Versions & history
- **Auto snapshots** — session start, editor chhodne par, template/blank design se pehle, aur har 5 minute
- **Manual versions** — “Save version” se kabhi bhi snapshot; thumbnails, page count, size aur time ke saath
- **Restore / delete / clear** — kisi bhi version par restore karo (restore se pehle current state bhi auto-save hota hai). 12 versions / ~1.5 MB tak localStorage me; bade designs purane versions trim kar dete hain
- Home rail ka **Projects** button yahi versions modal kholta hai

### Objects
- Drag, resize (corner handles), rotate, opacity, flip
- Fill color, stroke/outline, corner radius, image corner radius, shadow
- Align to page (6 directions), order (front/forward/backward/back)

### Files
- **Download** — five formats, sab offline:
  - **PNG / JPG** at 1×/2×/3×, transparent PNG (current page)
  - **PDF** — multi-page, one JPEG per page, print-ready (Standard/High quality)
  - **PPTX** — real OOXML slideshow, one image per slide, opens in PowerPoint/Keynote/LibreOffice
  - **Video** — WebM (VP9/VP8) via `canvas.captureStream()` + `MediaRecorder`, 720p/1080p, per-page duration, object animations included
- **Save / Open** project as `.kanvas.json` — v2 format me saare pages, transitions aur animations save hote hain; purani v1 files bhi khul jaati hain
- **Present** fullscreen preview — arrows/Page Up/Down se pages navigate karo; object animations aur page transitions live chalti hain
- **Autosave** — browser band karne par bhi saare pages wapas milte hain
- **Demo links** — `?demo=sale`, `?demo=quote`, `?demo=pitch`, `?demo=menu`, `?demo=festival`, `?demo=card`, `?demo=thumb`, `?demo=reel-tips`, `?demo=story-sale`, `?demo=yt-banner`, `?demo=yt-shorts`, `?demo=resume`, `?demo=podcast`, `?demo=wedding` … (any template id works)

### AI (optional — apni API key)
- **Bring your own key** — Google Gemini, Groq, OpenRouter, Ollama (local) ya koi bhi OpenAI-compatible endpoint
- Key sirf is browser ke `localStorage` me rehti hai; repo me kabhi nahi jati, aur autosave/export me bhi nahi aati. **Clear key** button se hata sakte ho
- **Caption** — design ke liye short social caption
- **Design ideas** — 3 quick layout ideas
- **Palette** — 5 colour palette; swatch par click karke page background banao
- **Rewrite text** — selected text ko clearer/engaging banao
- Test button se connection check; galat key / rate limit / network errors saaf message me
- AI **optional** hai — key na ho to app poora offline chalta hai, koi network call nahi

![AI panel — provider, key, model and actions](docs/ai.png)

### Mobile
- Responsive layout: bottom navigation, bottom-sheet panels, touch drag/resize
- `manifest.webmanifest` + apple meta tags — "Add to Home Screen" karke app ki tarah chalta hai

---

## Roadmap — coming soon 🚧

Ye features abhi app me **nahi** hain, agle versions ke liye planned hain:

| Feature | Status | Kya aayega |
|---|---|---|
| **MCP support** | 🔜 Coming soon | Kanvas ko [Model Context Protocol](https://modelcontextprotocol.io) se jodo — Claude, Codex ya kisi bhi MCP client se design banao, pages generate karo aur templates automate karo |
| **Video editing** | 🔜 Coming soon | Timeline editor — clips, trim/split, audio track, captions aur transitions; export MP4 me |
| **AI model** | 🟡 Early access | BYO-key AI (caption, ideas, palette, rewrite) live hai; on-device model — smart background removal (complex photos), text-to-design aur auto-layout abhi baaki |

> **Abhi kya hai:** core app 100% offline hai — bina key, bina network. AI **optional** hai: apni key daalo to caption/ideas/palette/rewrite chalte hain, warna kuch bhi network par nahi jata. Background remover classic flood-fill se chalta hai, aur video export `MediaRecorder` se WebM banata hai.

Roadmap par feedback chahiye? Repo me issue kholo ya discussion start karo.

---

## Keyboard shortcuts

| Shortcut | Kaam |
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

## Mobile app banane ke liye (next step)

Design already mobile-ready hai, isliye **Capacitor** se seedha native wrapper ban sakta hai:

```bash
npm init -y
npm i @capacitor/core @capacitor/cli
npx cap init Kanvas com.example.kanvas --web-dir=www
npm i @capacitor/android
npx cap add android
```

Phir `index.html`, `css/`, `js/`, `vendor/` ko `www/` folder me copy karke:

```bash
npx cap sync android
npx cap open android
```

Iske baad jo cheezein native me add karni hongi:
- share sheet se photo import (Capacitor Camera / Filesystem)
- gallery me export (`Filesystem.writeFile` + Share)
- haptics, splash screen, app icon
- Play Store ke liye signing

---

## Notes / limitations

- Undo history 40 steps tak (bade base64 images memory le sakte hain — uploads auto-compress hote hain).
- Autosave aur version history browser ke `localStorage` me hote hain; bohot bade designs me quota full ho sakta hai (tabhi "Save project" se `.json` rakhna best hai). History ~12 versions / 1.5 MB tak trim hoti hai.
- Background remover flat, corner-touching backgrounds ke liye best hai (product shots, logos, plain studio backgrounds). Photos ke complex backgrounds ke liye AI model nahi hai — offline rehne ke liye ye deliberate hai.
- Video export real time me record hota hai (3s page = 3s recording); export ke dauran tab visible rakho. Browser support Chrome/Edge me best hai (WebM VP9), Safari me VP8 fallback.
- PDF me har page ek JPEG image hai (selectable text nahi); PPTX me bhi har slide ek image hai, isliye layout har jagah same dikhta hai.
- Templates system fonts use karte hain (Impact, Georgia, Arial) taaki offline bhi wahi render ho; kisi doosre device par font thoda alag dikh sakta hai.
- Templates photo-free hain (type + shapes + gradients) taaki app offline rahe; photos chahiye to apni image upload karke shape ke upar rakh sakte hain.
- Naya template add karna easy hai: `js/templates.js` me ek object push karo — `{ id, name, cat, w, h, bg, make }` — thumbnail aur category filter automatically ban jayenge.
- AI key `localStorage` me plain text hoti hai (client-side app me isse zyada possible nahi). Shared/public computer par key save mat karo; **Clear key** se hata do. AI features internet chahte hain — bina key app offline hi rehta hai.
- AI provider browser se direct call hota hai, isliye CORS support zaroori hai: Gemini, Groq, OpenRouter aur Ollama chalte hain; OpenAI API ko proxy chahiye. Free tier limits provider ke hisaab se hain.

---

## License

MIT — dekho [LICENSE](LICENSE). Free to use, modify, share aur commercial projects me bhi.
