/* ============================================================================
   Kanvas — shared helpers, constants, icon set
   Classic script (no modules) so the app runs straight from file://
   ========================================================================== */
'use strict';

/* ------------------------------------------------------------------ utils */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => (s || 'design').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'design';
const uid = () => Math.random().toString(36).slice(2, 9);
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const fmt = n => Math.round(n * 10) / 10;

/* ------------------------------------------------------------- page sizes */
const PAGE_PRESETS = [
  /* social */
  { id: 'ig-post',     name: 'Instagram Post',    w: 1080, h: 1080, group: 'Social' },
  { id: 'ig-portrait', name: 'Instagram Portrait',w: 1080, h: 1350, group: 'Social' },
  { id: 'ig-story',    name: 'Instagram Story',   w: 1080, h: 1920, group: 'Social' },
  { id: 'ig-reel',     name: 'Instagram Reel',    w: 1080, h: 1920, group: 'Social' },
  { id: 'fb-post',     name: 'Facebook Post',     w: 1200, h: 630,  group: 'Social' },
  { id: 'fb-story',    name: 'Facebook Story',    w: 1080, h: 1920, group: 'Social' },
  { id: 'x-post',      name: 'X / Twitter Post',  w: 1600, h: 900,  group: 'Social' },
  { id: 'li-post',     name: 'LinkedIn Post',     w: 1200, h: 627,  group: 'Social' },
  { id: 'pin',         name: 'Pinterest Pin',     w: 1000, h: 1500, group: 'Social' },
  { id: 'wa-status',   name: 'WhatsApp Status',   w: 1080, h: 1920, group: 'Social' },

  /* video */
  { id: 'yt-thumb',    name: 'YouTube Thumbnail', w: 1280, h: 720,  group: 'Video' },
  { id: 'yt-shorts',   name: 'YouTube Shorts',    w: 1080, h: 1920, group: 'Video' },
  { id: 'yt-banner',   name: 'YouTube Banner',    w: 2560, h: 1440, group: 'Video' },
  { id: 'tiktok',      name: 'TikTok Video',      w: 1080, h: 1920, group: 'Video' },
  { id: 'twitch',      name: 'Twitch Banner',     w: 1200, h: 480,  group: 'Video' },
  { id: 'podcast',     name: 'Podcast Cover',     w: 3000, h: 3000, group: 'Video' },

  /* work / docs */
  { id: 'present',     name: 'Presentation 16:9', w: 1920, h: 1080, group: 'Work' },
  { id: 'present-43',  name: 'Presentation 4:3',  w: 1600, h: 1200, group: 'Work' },
  { id: 'a4',          name: 'A4 Document',       w: 1240, h: 1754, group: 'Work' },
  { id: 'a4-land',     name: 'A4 Landscape',      w: 1754, h: 1240, group: 'Work' },
  { id: 'letter',      name: 'US Letter',         w: 1275, h: 1650, group: 'Work' },
  { id: 'resume',      name: 'Resume',            w: 1240, h: 1754, group: 'Work' },
  { id: 'letterhead',  name: 'Letterhead',        w: 1240, h: 1754, group: 'Work' },
  { id: 'logo',        name: 'Logo',              w: 1080, h: 1080, group: 'Work' },
  { id: 'album',       name: 'Album Cover',       w: 3000, h: 3000, group: 'Work' },

  /* print / marketing */
  { id: 'poster',      name: 'Poster',            w: 1080, h: 1350, group: 'Print' },
  { id: 'flyer',       name: 'Flyer',             w: 1240, h: 1754, group: 'Print' },
  { id: 'menu',        name: 'Menu',              w: 1240, h: 1754, group: 'Print' },
  { id: 'bizcard',     name: 'Business Card',     w: 1050, h: 600,  group: 'Print' },
  { id: 'invite',      name: 'Invitation',        w: 1500, h: 2100, group: 'Print' },
  { id: 'book-cover',  name: 'Book Cover',        w: 1600, h: 2400, group: 'Print' },

  /* web */
  { id: 'email-head',  name: 'Email Header',      w: 1200, h: 400,  group: 'Web' },
  { id: 'web-banner',  name: 'Web Banner',        w: 1920, h: 600,  group: 'Web' },
  { id: 'ad-square',   name: 'Ad (1:1)',          w: 1200, h: 1200, group: 'Web' },
  { id: 'li-banner',   name: 'LinkedIn Banner',   w: 1584, h: 396,  group: 'Web' },
  { id: 'x-header',    name: 'X / Twitter Header',w: 1500, h: 500,  group: 'Web' }
];

const presetById = id => PAGE_PRESETS.find(p => p.id === id);
const presetMatch = (w, h) => PAGE_PRESETS.find(p => p.w === w && p.h === h);

/* ----------------------------------------------------------- aspect ratios */
const RATIOS = [
  { id: '1:1',  rw: 1,  rh: 1,  name: 'Square' },
  { id: '4:5',  rw: 4,  rh: 5,  name: 'Portrait' },
  { id: '9:16', rw: 9,  rh: 16, name: 'Story' },
  { id: '3:4',  rw: 3,  rh: 4,  name: 'Portrait' },
  { id: '2:3',  rw: 2,  rh: 3,  name: 'Pin' },
  { id: '1:2',  rw: 1,  rh: 2,  name: 'Tall' },
  { id: '4:3',  rw: 4,  rh: 3,  name: 'Classic' },
  { id: '3:2',  rw: 3,  rh: 2,  name: 'Photo' },
  { id: '16:9', rw: 16, rh: 9,  name: 'Widescreen' },
  { id: '2:1',  rw: 2,  rh: 1,  name: 'Wide' },
  { id: '5:4',  rw: 5,  rh: 4,  name: 'Classic' },
  { id: '21:9', rw: 21, rh: 9,  name: 'Cinema' }
];

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a) || 1);

/* 1080×1920 → "9:16", 1240×1754 → "1:1.41" */
function ratioLabel(w, h) {
  const a = Math.max(1, Math.round(w));
  const b = Math.max(1, Math.round(h));
  const g = gcd(a, b);
  const rw = Math.round(a / g), rh = Math.round(b / g);
  if (rw <= 20 && rh <= 20) return `${rw}:${rh}`;
  return rw >= rh ? `${(a / b).toFixed(2)}:1` : `1:${(b / a).toFixed(2)}`;
}

const ratioMatch = (w, h, r) => Math.abs(w * r.rh - h * r.rw) < 1.5;

function currentRatio(w = state.w, h = state.h) {
  return RATIOS.find(r => ratioMatch(w, h, r)) || null;
}

/* Keep the page's short side, derive the long side from the ratio. */
function sizeForRatio(r, w = state.w, h = state.h) {
  const base = clamp(Math.round(Math.min(w, h)), 240, 2400);
  const wide = r.rw >= r.rh;
  const big = Math.max(r.rw, r.rh);
  const small = Math.min(r.rw, r.rh);
  let nw = wide ? Math.round(base * big / small) : base;
  let nh = wide ? base : Math.round(base * big / small);
  const over = Math.max(nw, nh) / 6000;
  if (over > 1) { nw = Math.round(nw / over); nh = Math.round(nh / over); }
  return { w: nw, h: nh };
}

/* small visual box that mimics the ratio, max 24px */
function ratioBox(r, max = 22) {
  const s = max / Math.max(r.rw, r.rh);
  return [Math.max(6, Math.round(r.rw * s)), Math.max(6, Math.round(r.rh * s))];
}

function presetOptions(selectedId) {
  let html = '', group = '';
  PAGE_PRESETS.forEach(p => {
    if (p.group !== group) {
      if (group) html += '</optgroup>';
      group = p.group;
      html += `<optgroup label="${group}">`;
    }
    html += `<option value="${p.id}" ${p.id === selectedId ? 'selected' : ''}>${p.name} · ${ratioLabel(p.w, p.h)} — ${p.w}×${p.h}</option>`;
  });
  return html + '</optgroup>';
}

const FONTS = [
  'Arial', 'Georgia', 'Impact', 'Verdana', 'Trebuchet MS', 'Times New Roman',
  'Courier New', 'Segoe UI', 'Comic Sans MS', 'Palatino Linotype', 'Bahnschrift'
];

const PALETTE = [
  '#0a0a0a', '#ffffff', '#007ba7', '#ff2d95', '#3aa3c7', '#ff6ab5',
  '#ff9f43', '#54a0ff', '#006387', '#10ac84', '#ee5253', '#c8d6e5',
  '#f7f1e6', '#dfe6e9', '#2d3436', '#ffe4f1'
];

const GRADIENTS = [
  ['#007ba7', '#ff2d95'],
  ['#ff9a8b', '#ff6a88'],
  ['#f6d365', '#fda085'],
  ['#a1c4fd', '#c2e9fb'],
  ['#1a1a2e', '#16213e'],
  ['#fbc2eb', '#a6c1ee'],
  ['#43e97b', '#38f9d7'],
  ['#fa709a', '#fee140'],
  ['#30cfd0', '#330867'],
  ['#ffecd2', '#fcb69f'],
  ['#4facfe', '#00f2fe'],
  ['#0f0c29', '#302b63']
];

const EMOJIS = [
  '✦', '★', '❤', '🔥', '✨', '🎉', '💡', '📌', '✔', '➜', '☀', '🌈',
  '🍕', '☕', '🎵', '📷', '🚀', '💰', '🏆', '🎁', '😀', '😍', '😂', '🤩',
  '👀', '👍', '🙌', '💯', '⚡', '🌸', '🍀', '🦋', '🐱', '🍩', '🍔', '🎧',
  '📱', '💻', '🖼', '🗒', '🛒', '📍', '🌿', '🕶', '🎬', '🍿'
];

/* -------------------------------------------------------------- icon set */
const ICONS = {
  templates: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  pages: '<rect x="4" y="6" width="12" height="15" rx="2"/><path d="M9 3h9a2 2 0 0 1 2 2v12"/>',
  elements: '<circle cx="7" cy="7" r="4"/><rect x="13" y="3" width="8" height="8" rx="2"/><path d="m7 21 4.2-7H2.8z"/>',
  text: '<path d="M5 5h14"/><path d="M12 5v14"/><path d="M9 19h6"/>',
  uploads: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  bg: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
  design: '<path d="M4 6h9M17 6h3M4 12h4M12 12h8M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  download: '<path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M4 20h16"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m3 17 5-4 4 3 3-3 6 5"/>',
  play: '<path d="m8 5 11 7-11 7z"/>',
  eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>',
  eyeOff: '<path d="m4 4 16 16"/><path d="M9.9 5.9A10.6 10.6 0 0 1 12 5.5c6.4 0 10 6.5 10 6.5a17 17 0 0 1-3.2 4.1"/><path d="M6.3 7.8A17.7 17.7 0 0 0 2 12s3.6 6.5 10 6.5c1.5 0 2.9-.3 4.1-.9"/><path d="M9.9 10.1a3 3 0 0 0 4.2 4.2"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  unlock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.7-1.6"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M6 7v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7"/><path d="M10 11v6M14 11v6"/>',
  up: '<path d="m6 14 6-6 6 6"/>',
  down: '<path d="m6 10 6 6 6-6"/>',
  front: '<path d="M12 4v12"/><path d="m7 9 5-5 5 5"/><path d="M4 20h16"/>',
  back: '<path d="M12 20V8"/><path d="m7 15 5 5 5-5"/><path d="M4 4h16"/>',
  dupe: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  bold: '<path d="M7 5h6a4 4 0 0 1 0 8H7z"/><path d="M7 13h7a4 4 0 0 1 0 8H7z"/>',
  italic: '<path d="M16 5h-5M13 19H8M14 5l-4 14"/>',
  underline: '<path d="M7 4v7a5 5 0 0 0 10 0V4"/><path d="M5 21h14"/>',
  alignLeft: '<path d="M4 6h16M4 12h10M4 18h14"/>',
  alignCenter: '<path d="M4 6h16M7 12h10M5 18h14"/>',
  alignRight: '<path d="M4 6h16M10 12h10M6 18h14"/>',
  alignJustify: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l3 2"/>',
  anim: '<path d="M3 16c3.8 0 4.2-9 8.2-9s4.4 9 8.3 9"/><circle cx="12" cy="4.6" r="1.5"/><path d="M3 20h18"/>',
  dots: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  video: '<rect x="3" y="6" width="12" height="12" rx="3"/><path d="m15 10 6-3v10l-6-3z"/>',
  wand: '<path d="m4 20 9.5-9.5"/><path d="m14.5 4 .9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"/><path d="m19 13 .6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6z"/>',
  pdf: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M8 13h8M8 17h5"/>',
  ppt: '<rect x="4" y="3" width="16" height="12" rx="2"/><path d="M12 15v4M8 21h8"/><path d="M8 7h5a2 2 0 0 1 0 4H8z"/>',
  restore: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M9 12h6"/>',
  sparkle: '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z"/>',
ai: '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z"/>'
};

const icon = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;

/* ---------------------------------------------------------------- shapes */
const SHAPES = [
  { id: 'rect',     label: 'Rectangle', svg: '<rect x="3" y="6" width="18" height="12" rx="1"/>' },
  { id: 'round',    label: 'Rounded',   svg: '<rect x="3" y="5" width="18" height="14" rx="5"/>' },
  { id: 'circle',   label: 'Circle',    svg: '<circle cx="12" cy="12" r="8.5"/>' },
  { id: 'triangle', label: 'Triangle',  svg: '<path d="M12 3.5 21.5 20H2.5z"/>' },
  { id: 'line',     label: 'Line',      svg: '<rect x="2" y="11" width="20" height="2.6" rx="1.3"/>' },
  { id: 'arrow',    label: 'Arrow',     svg: '<path d="M2 9h10V4.5l9 7.5-9 7.5V15H2z"/>' },
  { id: 'star',     label: 'Star',      svg: '<path d="m12 2.6 2.9 6.1 6.6.9-4.8 4.6 1.2 6.6-5.9-3.2-5.9 3.2 1.2-6.6L2.5 9.6l6.6-.9z"/>' },
  { id: 'heart',    label: 'Heart',     svg: '<path d="M12 21S2.5 15.4 2.5 9.6A4.9 4.9 0 0 1 12 6.9a4.9 4.9 0 0 1 9.5 2.7C21.5 15.4 12 21 12 21z"/>' },
  { id: 'bubble',   label: 'Bubble',    svg: '<path d="M3 4h18v12H9l-6 4z"/>' },
  { id: 'diamond',  label: 'Diamond',   svg: '<path d="m12 2.5 8.5 9.5-8.5 9.5L3.5 12z"/>' },
  { id: 'ring',     label: 'Ring',      svg: '<path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zm0 5.2a4.3 4.3 0 1 1 0 8.6 4.3 4.3 0 0 1 0-8.6z"/>' },
  { id: 'half',     label: 'Arch',      svg: '<path d="M2.5 19a9.5 9.5 0 0 1 19 0z"/>' }
];

/* ------------------------------------------------------------- text styles */
const TEXT_STYLES = [
  { kind: 'heading',    name: 'Add a heading',    sample: 'Heading',    css: 'font-size:21px;font-weight:800;' },
  { kind: 'subheading', name: 'Add a subheading', sample: 'Subheading', css: 'font-size:17px;font-weight:600;' },
  { kind: 'body',       name: 'Add body text',    sample: 'Body text',  css: 'font-size:14px;font-weight:400;' }
];

/* --------------------------------------------------------- fabric helpers */
function starPoints(spikes, outer, inner) {
  const pts = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI / spikes) * i - Math.PI / 2;
    pts.push({ x: Math.cos(a) * r + outer, y: Math.sin(a) * r + outer });
  }
  return pts;
}

function linearGradient(w, h, stops) {
  return new fabric.Gradient({
    type: 'linear',
    gradientUnits: 'pixels',
    coords: { x1: 0, y1: 0, x2: w, y2: h },
    colorStops: stops.map(([c, o]) => ({ color: c, offset: o }))
  });
}
