/* ============================================================================
   Kanvas — template library (built with Fabric objects on demand)
   60 curated templates across 9 categories. No external images: every design
   uses type, colour and geometry, so it works offline and stays editable.
   ========================================================================== */
'use strict';

const INK = '#14172A';
const CREAM = '#F7F1E6';

/* small factories ---------------------------------------------------------- */
const T = {
  txt(str, o = {}) {
    return new fabric.Textbox(str, Object.assign({
      fontFamily: 'Arial', fill: '#14172a', fontSize: 64, width: 600,
      textAlign: 'left', lineHeight: 1.18, left: 100, top: 100
    }, o));
  },
  itext(str, o = {}) {
    return new fabric.IText(str, Object.assign({
      fontFamily: 'Arial', fill: '#14172a', fontSize: 64, left: 100, top: 100
    }, o));
  },
  rect(o = {}) { return new fabric.Rect(Object.assign({ width: 200, height: 200, fill: '#14172a', left: 100, top: 100 }, o)); },
  circle(o = {}) { return new fabric.Circle(Object.assign({ radius: 100, fill: '#14172a', left: 100, top: 100, originX: 'center', originY: 'center' }, o)); },
  path(d, o = {}) { return new fabric.Path(d, Object.assign({ fill: '#14172a', left: 100, top: 100 }, o)); },

  rule(x, y, len, th = 3, fill = INK) {
    return new fabric.Rect({ left: x, top: y, width: len, height: th, fill });
  },

  dash(x1, y1, x2, y2, stroke = '#ffffff', width = 2, dash = [14, 12]) {
    return new fabric.Line([x1, y1, x2, y2], { stroke, strokeWidth: width, strokeDashArray: dash });
  },

  ring(cx, cy, r, stroke, width = 4) {
    return new fabric.Circle({
      radius: r, left: cx, top: cy, originX: 'center', originY: 'center',
      fill: 'rgba(0,0,0,0)', stroke, strokeWidth: width
    });
  },

  /* rounded label. Align is 'center' (default) or 'left'. */
  pill(text, o = {}) {
    const fs = o.fontSize || 26;
    const t = new fabric.IText(text, {
      fontFamily: o.fontFamily || 'Arial',
      fontSize: fs,
      fontWeight: o.fontWeight || '700',
      charSpacing: o.charSpacing == null ? 60 : o.charSpacing,
      fill: o.fill || INK,
      lineHeight: 1
    });
    t.initDimensions();
    const padX = o.padX == null ? 56 : o.padX;
    const padY = o.padY == null ? 20 : o.padY;
    const bw = Math.round(t.width + padX * 2);
    const bh = Math.round(fs * 1.25 + padY);
    const x = o.left == null ? 100 : o.left;
    const y = o.top == null ? 100 : o.top;
    const leftAligned = o.align === 'left';
    const rect = new fabric.Rect({
      left: leftAligned ? x : x, top: y,
      width: bw, height: bh,
      rx: o.rx == null ? bh / 2 : o.rx,
      ry: o.rx == null ? bh / 2 : o.rx,
      fill: o.bg || INK,
      stroke: o.stroke || null,
      strokeWidth: o.stroke ? (o.strokeWidth || 2) : 0,
      originX: leftAligned ? 'left' : 'center',
      originY: 'center'
    });
    t.set({
      left: leftAligned ? x + padX : x,
      top: y,
      originX: leftAligned ? 'left' : 'center',
      originY: 'center'
    });
    return [rect, t];
  }
};

const TEMPLATES = [
  /* ------------------------------------------------------------- Instagram */
  {
    id: 'sale', name: 'Weekend Sale', cat: 'Instagram', w: 1080, h: 1080, theme: 'Bold retail',
    bg: () => '#F7C948',
    make: (w, h) => [
      T.itext('UP TO', { fontSize: 30, charSpacing: 340, left: w / 2, top: 150, originX: 'center', fontWeight: '700' }),
      T.itext('WEEKEND', { fontFamily: 'Impact', fontSize: 132, left: w / 2, top: 205, originX: 'center', fill: INK }),
      T.itext('SALE', { fontFamily: 'Impact', fontSize: 310, left: w / 2, top: 340, originX: 'center', fill: INK }),
      T.circle({ radius: 92, left: w - 150, top: 175, fill: INK }),
      T.itext('50%\nOFF', { fontSize: 44, left: w - 150, top: 175, originX: 'center', originY: 'center', fill: '#F7C948', textAlign: 'center', fontWeight: '800', lineHeight: 1.05 }),
      T.itext('EVERYTHING MUST GO', { fontSize: 34, charSpacing: 180, left: w / 2, top: 735, originX: 'center', fontWeight: '700' }),
      T.rect({ left: 0, top: h - 150, width: w, height: 150, fill: INK }),
      T.itext('SHOP NOW  →', { fontSize: 40, charSpacing: 120, fill: '#ffffff', left: w / 2, top: h - 105, originX: 'center', fontWeight: '700' })
    ]
  },
  {
    id: 'quote', name: 'Daily Quote', cat: 'Instagram', w: 1080, h: 1920, theme: 'Motivation',
    bg: (w, h) => linearGradient(w, h, [['#FFE29F', 0], ['#FFA99F', 1]]),
    make: (w, h) => [
      T.itext('“', { fontFamily: 'Georgia', fontSize: 260, fill: '#ff7a59', left: 110, top: 430 }),
      T.txt('Creativity is intelligence having fun.', {
        fontFamily: 'Georgia', fontStyle: 'italic', fontSize: 84, lineHeight: 1.25,
        width: w - 220, left: w / 2, top: 760, originX: 'center', textAlign: 'center', fill: '#2b1b3d'
      }),
      T.rect({ left: w / 2 - 60, top: 1210, width: 120, height: 4, fill: '#2b1b3d' }),
      T.itext('ALBERT EINSTEIN', { fontSize: 26, charSpacing: 420, left: w / 2, top: 1270, originX: 'center', fill: '#5a4368', fontWeight: '700' }),
      T.circle({ radius: 26, left: 120, top: 1640, fill: '#ff7a59' }),
      T.circle({ radius: 60, left: w - 120, top: 1720, fill: 'rgba(255,255,255,.45)' })
    ]
  },
  {
    id: 'ig-launch', name: 'New Drop', cat: 'Instagram', w: 1080, h: 1080, theme: 'Launch',
    bg: (w, h) => linearGradient(w, h, [['#7D5CFF', 0], ['#00C2B2', 1]]),
    make: (w, h) => [
      T.ring(930, 1000, 390, 'rgba(255,255,255,.18)', 2),
      T.ring(930, 1000, 260, 'rgba(255,255,255,.14)', 2),
      T.itext('NEW COLLECTION', { fontSize: 26, charSpacing: 320, left: w / 2, top: 160, originX: 'center', fill: 'rgba(255,255,255,.85)', fontWeight: '700' }),
      T.itext('DROP', { fontFamily: 'Impact', fontSize: 250, left: w / 2, top: 300, originX: 'center', fill: '#ffffff' }),
      T.itext('01', { fontFamily: 'Impact', fontSize: 300, left: w / 2, top: 520, originX: 'center', fill: 'rgba(0,0,0,0)', stroke: '#ffffff', strokeWidth: 4 }),
      ...T.pill('SHOP NOW', { left: w / 2, top: 880, fontSize: 30, charSpacing: 140, bg: '#ffffff', fill: INK, padX: 74 }),
      T.itext('KANVAS.STUDIO', { fontSize: 22, charSpacing: 380, left: w / 2, top: 1000, originX: 'center', fill: 'rgba(255,255,255,.7)', fontWeight: '600' })
    ]
  },
  {
    id: 'ig-minimal', name: 'Studio Note', cat: 'Instagram', w: 1080, h: 1080, theme: 'Minimal',
    bg: () => CREAM,
    make: (w, h) => [
      T.itext('STUDIO NOTE — 04', { fontSize: 24, charSpacing: 280, left: 110, top: 118, fill: INK, fontWeight: '700' }),
      T.itext('Less,\nbut better.', { fontFamily: 'Georgia', fontStyle: 'italic', fontSize: 132, left: 106, top: 280, fill: '#2B2620', lineHeight: 1.12 }),
      T.rule(110, 700, 120, 3, '#2B2620'),
      T.txt('A quiet feed is a confident feed. Edit more, post less, and let one good idea breathe.', {
        fontSize: 32, lineHeight: 1.5, width: 600, left: 110, top: 748, fill: '#5A5348'
      }),
      T.circle({ radius: 92, left: w - 140, top: h - 140, fill: '#E9C9A8' }),
      T.itext('K', { fontSize: 54, fontWeight: '800', left: w - 140, top: h - 140, originX: 'center', originY: 'center', fill: '#2B2620' })
    ]
  },
  {
    id: 'ig-collage', name: 'Three Things', cat: 'Instagram', w: 1080, h: 1080, theme: 'Collage',
    bg: () => '#F2E8DC',
    make: (w, h) => [
      T.rect({ left: 60, top: 150, width: 300, height: 360, rx: 20, ry: 20, fill: '#FF5A5F' }),
      T.itext('01', { fontFamily: 'Impact', fontSize: 96, left: 82, top: 176, fill: '#ffffff' }),
      T.itext('BOLD TYPE', { fontSize: 20, charSpacing: 160, left: 82, top: 452, fill: '#ffffff', fontWeight: '700' }),
      T.rect({ left: 60, top: 550, width: 300, height: 380, rx: 20, ry: 20, fill: '#54A0FF' }),
      T.itext('02', { fontFamily: 'Impact', fontSize: 96, left: 82, top: 576, fill: '#ffffff' }),
      T.itext('CLEAN GRID', { fontSize: 20, charSpacing: 160, left: 82, top: 872, fill: '#ffffff', fontWeight: '700' }),
      T.rect({ left: 400, top: 150, width: 620, height: 780, rx: 26, ry: 26, fill: INK }),
      T.itext('THREE\nTHINGS', { fontFamily: 'Impact', fontSize: 124, left: 436, top: 330, fill: '#ffffff', lineHeight: 0.98 }),
      T.itext('to know before you post', { fontSize: 28, left: 438, top: 648, fill: '#9AA3C7' }),
      T.itext('SWIPE →', { fontSize: 30, charSpacing: 160, left: 438, top: 812, fill: '#F7C948', fontWeight: '700' })
    ]
  },
  {
    id: 'ig-carousel', name: 'Carousel Cover', cat: 'Instagram', w: 1080, h: 1350, theme: 'Tips',
    bg: () => '#0E1226',
    make: (w, h) => [
      T.itext('5 TIPS FOR BETTER DESIGN', { fontSize: 26, charSpacing: 220, left: w / 2, top: 120, originX: 'center', fill: '#00C2B2', fontWeight: '700' }),
      T.itext('SWIPE', { fontFamily: 'Impact', fontSize: 280, left: w / 2, top: 330, originX: 'center', fill: '#ffffff' }),
      T.itext('→', { fontSize: 200, left: w / 2, top: 640, originX: 'center', fill: '#F7C948' }),
      ...(function () {
        const out = [];
        for (let i = 0; i < 5; i++) {
          out.push(T.circle({ radius: 10, left: w / 2 - 76 + i * 38, top: 1080, fill: i === 0 ? '#F7C948' : 'rgba(255,255,255,.3)' }));
        }
        return out;
      })(),
      T.itext('KANVAS STUDIO', { fontSize: 22, charSpacing: 420, left: w / 2, top: 1180, originX: 'center', fill: 'rgba(255,255,255,.55)', fontWeight: '600' })
    ]
  },
  {
    id: 'ig-testimonial', name: 'Testimonial', cat: 'Instagram', w: 1080, h: 1080, theme: 'Social proof',
    bg: () => '#FFFFFF',
    make: (w, h) => [
      T.rect({ left: 0, top: 0, width: w, height: 14, fill: '#6C5CE7' }),
      T.itext('“', { fontFamily: 'Georgia', fontSize: 250, left: 96, top: 120, fill: '#E8E4FF', lineHeight: 1 }),
      T.txt('This replaced three tools for our whole team. We ship campaigns in hours, not weeks.', {
        fontFamily: 'Georgia', fontStyle: 'italic', fontSize: 58, lineHeight: 1.32, width: 840, left: 120, top: 360, fill: '#1E2138'
      }),
      T.itext('★★★★★', { fontSize: 44, left: 120, top: 742, fill: '#F7C948' }),
      T.itext('RIYA MENON', { fontSize: 28, charSpacing: 260, left: 120, top: 830, fill: INK, fontWeight: '700' }),
      T.itext('Founder, Studio Nine', { fontSize: 26, left: 120, top: 880, fill: '#6B7280' }),
      T.circle({ radius: 120, left: w - 40, top: h - 40, fill: '#F2EFFF' })
    ]
  },
  {
    id: 'reel-tips', name: 'Reel Cover — 3 Tips', cat: 'Instagram', w: 1080, h: 1920, theme: 'Reels',
    bg: () => '#101322',
    make: (w, h) => [
      T.rect({ left: 60, top: 70, width: 960, height: 6, fill: 'rgba(255,255,255,.18)' }),
      T.rect({ left: 60, top: 70, width: 340, height: 6, fill: '#F7C948' }),
      ...T.pill('REEL', { left: 150, top: 250, fontSize: 24, charSpacing: 240, bg: '#F7C948', fill: INK, padX: 40 }),
      T.itext('3', { fontFamily: 'Impact', fontSize: 460, left: 76, top: 330, fill: '#F7C948' }),
      T.itext('TIPS', { fontFamily: 'Impact', fontSize: 300, left: 76, top: 850, fill: '#ffffff' }),
      T.rect({ left: 86, top: 1180, width: 700, height: 12, fill: '#00C2B2' }),
      T.itext('FOR BETTER REELS', { fontSize: 44, charSpacing: 220, left: 86, top: 1240, fill: '#ffffff', fontWeight: '700' }),
      T.itext('@kanvas.studio', { fontSize: 34, left: 86, top: 1740, fill: 'rgba(255,255,255,.65)' }),
      T.circle({ radius: 320, left: w - 60, top: h - 260, fill: 'rgba(125,92,255,.35)' })
    ]
  },
  {
    id: 'story-drop', name: 'Story — New Drop', cat: 'Instagram', w: 1080, h: 1920, theme: 'Story',
    bg: (w, h) => linearGradient(w, h, [['#FF9A8B', 0], ['#FF6A88', 1]]),
    make: (w, h) => [
      T.rect({ left: 60, top: 70, width: 960, height: 6, fill: 'rgba(255,255,255,.35)' }),
      T.rect({ left: 60, top: 70, width: 280, height: 6, fill: '#ffffff' }),
      T.itext('24 HOURS ONLY', { fontSize: 28, charSpacing: 320, left: w / 2, top: 300, originX: 'center', fill: '#ffffff', fontWeight: '700' }),
      T.itext('NEW', { fontFamily: 'Impact', fontSize: 330, left: w / 2, top: 470, originX: 'center', fill: '#ffffff' }),
      T.itext('DROP', { fontFamily: 'Impact', fontSize: 330, left: w / 2, top: 770, originX: 'center', fill: '#14172A' }),
      ...T.pill('SHOP THE DROP', { left: w / 2, top: 1330, fontSize: 30, charSpacing: 120, bg: '#ffffff', fill: INK, padX: 80 }),
      T.itext('LINK IN BIO', { fontSize: 26, charSpacing: 360, left: w / 2, top: 1700, originX: 'center', fill: 'rgba(255,255,255,.8)', fontWeight: '600' }),
      T.ring(w / 2, 1780, 700, 'rgba(255,255,255,.12)', 2)
    ]
  },
  {
    id: 'story-poll', name: 'Story — Poll', cat: 'Instagram', w: 1080, h: 1920, theme: 'Engagement',
    bg: () => '#D9F5EF',
    make: (w, h) => [
      T.rect({ left: 60, top: 70, width: 960, height: 6, fill: 'rgba(16,35,31,.15)' }),
      T.rect({ left: 60, top: 70, width: 420, height: 6, fill: '#10231F' }),
      T.itext('QUICK QUESTION', { fontSize: 28, charSpacing: 300, left: w / 2, top: 300, originX: 'center', fill: '#10231F', fontWeight: '700' }),
      T.itext('THIS\nOR\nTHAT?', { fontFamily: 'Impact', fontSize: 230, left: w / 2, top: 420, originX: 'center', fill: '#10231F', textAlign: 'center', lineHeight: 0.96 }),
      ...T.pill('COFFEE', { left: w / 2, top: 1250, fontSize: 46, charSpacing: 200, bg: '#10231F', fill: '#ffffff', padX: 96 }),
      ...T.pill('TEA', { left: w / 2, top: 1400, fontSize: 46, charSpacing: 200, bg: '#ffffff', fill: '#10231F', padX: 120 }),
      T.itext('TAP TO VOTE', { fontSize: 26, charSpacing: 340, left: w / 2, top: 1700, originX: 'center', fill: '#10231F', fontWeight: '600' })
    ]
  },
  {
    id: 'ig-dark-quote', name: 'Dark Quote', cat: 'Instagram', w: 1080, h: 1080, theme: 'Motivation',
    bg: () => '#14172A',
    make: (w, h) => [
      T.itext('“', { fontFamily: 'Georgia', fontSize: 220, left: 106, top: 130, fill: '#00C2B2', lineHeight: 1 }),
      T.txt('Make it simple,\nthen make it\nbeautiful.', {
        fontFamily: 'Georgia', fontStyle: 'italic', fontSize: 86, lineHeight: 1.18,
        width: w - 220, left: w / 2, top: 350, originX: 'center', textAlign: 'center', fill: '#ffffff'
      }),
      T.rule(w / 2 - 70, 760, 140, 3, '#00C2B2'),
      T.itext('DAILY REMINDER', { fontSize: 22, charSpacing: 400, left: w / 2, top: 810, originX: 'center', fill: '#9AA3C7', fontWeight: '700' }),
      T.circle({ radius: 70, left: 80, top: 980, fill: 'rgba(0,194,178,.2)' }),
      T.circle({ radius: 40, left: w - 90, top: 120, fill: 'rgba(125,92,255,.3)' })
    ]
  },
  {
    id: 'ig-tips', name: 'Free Guide', cat: 'Instagram', w: 1080, h: 1080, theme: 'Tips',
    bg: () => '#EEF2FF',
    make: (w, h) => [
      ...T.pill('FREE GUIDE', { left: w / 2, top: 140, fontSize: 24, charSpacing: 260, bg: '#6C5CE7', fill: '#ffffff' }),
      T.itext('5 WAYS TO\nGROW ON IG', { fontFamily: 'Impact', fontSize: 118, left: w / 2, top: 300, originX: 'center', fill: INK, textAlign: 'center', lineHeight: 1.02 }),
      T.rule(w / 2 - 90, 690, 180, 4, '#6C5CE7'),
      T.txt('Save this post — the checklist is in the caption.', {
        fontSize: 32, lineHeight: 1.4, width: 700, left: w / 2, top: 740, originX: 'center', textAlign: 'center', fill: '#5B6280'
      }),
      T.itext('SAVE THIS POST', { fontSize: 24, charSpacing: 300, left: w / 2, top: 880, originX: 'center', fill: INK, fontWeight: '700' })
    ]
  },
  {
    id: 'story-sale', name: 'Story — Sale', cat: 'Instagram', w: 1080, h: 1920, theme: 'Retail',
    bg: () => '#F7C948',
    make: (w, h) => [
      T.rect({ left: 60, top: 70, width: 960, height: 6, fill: 'rgba(20,23,42,.18)' }),
      T.rect({ left: 60, top: 70, width: 500, height: 6, fill: INK }),
      T.itext('UP TO', { fontSize: 40, charSpacing: 420, left: w / 2, top: 300, originX: 'center', fill: INK, fontWeight: '700' }),
      T.itext('50%', { fontFamily: 'Impact', fontSize: 430, left: w / 2, top: 390, originX: 'center', fill: INK }),
      T.itext('OFF', { fontFamily: 'Impact', fontSize: 430, left: w / 2, top: 740, originX: 'center', fill: INK }),
      T.itext('WEEKEND SALE', { fontFamily: 'Impact', fontSize: 92, left: w / 2, top: 1270, originX: 'center', fill: INK }),
      T.itext('EVERYTHING MUST GO', { fontSize: 28, charSpacing: 200, left: w / 2, top: 1390, originX: 'center', fill: INK, fontWeight: '600' }),
      T.rect({ left: 0, top: h - 260, width: w, height: 260, fill: INK }),
      T.itext('SHOP NOW  →', { fontSize: 54, charSpacing: 140, left: w / 2, top: h - 180, originX: 'center', fill: '#ffffff', fontWeight: '700' })
    ]
  },
  /* ----------------------------------------------------------------- Video */
  {
    id: 'thumb', name: 'YouTube Thumbnail', cat: 'Video', w: 1280, h: 720, theme: 'Creator',
    bg: () => '#111318',
    make: (w, h) => [
      T.rect({ left: 0, top: 0, width: w, height: h, fill: '#111318' }),
      T.circle({ radius: 240, left: w - 60, top: 120, fill: 'rgba(255,90,95,.9)' }),
      T.itext('EP. 01', { fontSize: 24, charSpacing: 260, fill: '#F7C948', left: 84, top: 90, fontWeight: '700' }),
      T.itext('MAKE IT', { fontFamily: 'Impact', fontSize: 150, fill: '#ffffff', left: 76, top: 190 }),
      T.itext('BOLD', { fontFamily: 'Impact', fontSize: 210, fill: '#F7C948', left: 76, top: 330 }),
      ...T.pill('WATCH NOW', { left: 76, top: 640, align: 'left', fontSize: 22, charSpacing: 160, bg: '#ffffff', fill: '#111318', padX: 34, padY: 14 })
    ]
  },
  {
    id: 'yt-shorts', name: 'Shorts Cover', cat: 'Video', w: 1080, h: 1920, theme: 'Shorts',
    bg: () => '#0B0B0F',
    make: (w, h) => [
      T.rect({ left: 0, top: 0, width: 24, height: h, fill: '#FF0033' }),
      ...T.pill('SHORTS', { left: 84, top: 260, align: 'left', fontSize: 26, charSpacing: 260, bg: '#FF0033', fill: '#ffffff' }),
      T.itext('DON\'T', { fontFamily: 'Impact', fontSize: 300, left: 74, top: 360, fill: '#ffffff' }),
      T.itext('SKIP', { fontFamily: 'Impact', fontSize: 300, left: 74, top: 680, fill: '#F7C948' }),
      T.itext('FULL VIDEO ON MY CHANNEL', { fontSize: 28, charSpacing: 200, left: 84, top: 1680, fill: 'rgba(255,255,255,.7)', fontWeight: '600' }),
      ...T.pill('WATCH  →', { left: 84, top: 1780, align: 'left', fontSize: 28, charSpacing: 140, bg: '#ffffff', fill: '#0B0B0F', padX: 46 }),
      T.ring(w + 80, 1500, 520, 'rgba(255,0,51,.25)', 2)
    ]
  },
  {
    id: 'yt-banner', name: 'YouTube Banner', cat: 'Video', w: 2560, h: 1440, theme: 'Channel art',
    bg: () => '#0E1226',
    make: (w, h) => [
      T.ring(150, 300, 300, 'rgba(0,194,178,.25)', 3),
      T.ring(150, 300, 430, 'rgba(0,194,178,.12)', 3),
      T.ring(2420, 1140, 360, 'rgba(125,92,255,.3)', 3),
      T.ring(2420, 1140, 500, 'rgba(125,92,255,.14)', 3),
      T.itext('KANVAS STUDIO', { fontSize: 38, charSpacing: 520, left: w / 2, top: 545, originX: 'center', fill: '#00C2B2', fontWeight: '700' }),
      T.itext('DESIGN BETTER, FASTER.', { fontFamily: 'Impact', fontSize: 150, left: w / 2, top: 620, originX: 'center', fill: '#ffffff' }),
      T.itext('New tutorials every Friday  ·  120k creators', { fontSize: 38, left: w / 2, top: 840, originX: 'center', fill: '#9AA3C7' }),
      T.itext('kanvas.studio', { fontSize: 26, charSpacing: 300, left: 70, top: 1350, fill: 'rgba(255,255,255,.45)', fontWeight: '600' })
    ]
  },
  {
    id: 'tiktok', name: 'TikTok Cover', cat: 'Video', w: 1080, h: 1920, theme: 'TikTok',
    bg: () => '#000000',
    make: (w, h) => [
      T.itext('POV:', { fontSize: 56, left: 84, top: 300, fill: '#ffffff', fontWeight: '700' }),
      T.itext('you found', { fontSize: 132, left: 80, top: 390, fill: '#ffffff', fontWeight: '800', lineHeight: 1.04 }),
      T.itext('the edit', { fontSize: 132, left: 80, top: 550, fill: '#00F2EA', fontWeight: '800', lineHeight: 1.04 }),
      T.itext('wait for the drop →', { fontSize: 38, left: 84, top: 780, fill: '#9AA3C7' }),
      T.circle({ radius: 36, left: w - 92, top: 1200, fill: '', stroke: '#ffffff', strokeWidth: 2 }),
      T.itext('♥', { fontSize: 32, left: w - 92, top: 1200, originX: 'center', originY: 'center', fill: '#ffffff' }),
      T.circle({ radius: 36, left: w - 92, top: 1310, fill: '', stroke: '#ffffff', strokeWidth: 2 }),
      T.itext('···', { fontSize: 30, left: w - 92, top: 1300, originX: 'center', fill: '#ffffff' }),
      T.circle({ radius: 36, left: w - 92, top: 1420, fill: '', stroke: '#ffffff', strokeWidth: 2 }),
      T.itext('↗', { fontSize: 32, left: w - 92, top: 1420, originX: 'center', originY: 'center', fill: '#ffffff' }),
      ...T.pill('FOLLOW', { left: 84, top: 1700, align: 'left', fontSize: 26, charSpacing: 200, bg: '#FE2C55', fill: '#ffffff' }),
      T.itext('@kanvas', { fontSize: 34, left: 84, top: 1800, fill: 'rgba(255,255,255,.75)' })
    ]
  },
  {
    id: 'twitch', name: 'Twitch Banner', cat: 'Video', w: 1200, h: 480, theme: 'Streaming',
    bg: () => '#7D5CFF',
    make: (w, h) => [
      T.ring(1060, 240, 210, 'rgba(255,255,255,.25)', 3),
      T.circle({ radius: 62, left: 960, top: 150, fill: '#F7C948' }),
      ...T.pill('LIVE', { left: 70, top: 100, align: 'left', fontSize: 24, charSpacing: 240, bg: '#FF3B3B', fill: '#ffffff', padX: 34, padY: 12 }),
      T.itext('FRIDAY 8PM', { fontFamily: 'Impact', fontSize: 112, left: 66, top: 160, fill: '#ffffff' }),
      T.itext('DESIGN STREAMS  ·  EVERY WEEK', { fontSize: 24, charSpacing: 200, left: 70, top: 330, fill: 'rgba(255,255,255,.8)', fontWeight: '600' }),
      T.itext('twitch.tv/kanvas', { fontSize: 24, left: 70, top: 400, fill: 'rgba(255,255,255,.65)' })
    ]
  },
  {
    id: 'podcast', name: 'Podcast Cover', cat: 'Video', w: 3000, h: 3000, theme: 'Podcast',
    bg: () => '#0E1226',
    make: (w, h) => [
      T.ring(w / 2, h / 2, 720, 'rgba(0,194,178,.18)', 4),
      T.ring(w / 2, h / 2, 960, 'rgba(0,194,178,.12)', 4),
      T.ring(w / 2, h / 2, 1200, 'rgba(125,92,255,.12)', 4),
      ...T.pill('EP. 12', { left: w / 2, top: 640, fontSize: 44, charSpacing: 300, bg: '#00C2B2', fill: '#0E1226', padX: 70 }),
      T.itext('THE\nCREATIVE\nHOUR', { fontFamily: 'Impact', fontSize: 320, left: w / 2, top: 920, originX: 'center', fill: '#ffffff', textAlign: 'center', lineHeight: 0.9 }),
      T.rule(w / 2 - 140, 2160, 280, 6, '#00C2B2'),
      T.itext('WITH AARAV & MEERA', { fontSize: 52, charSpacing: 300, left: w / 2, top: 2240, originX: 'center', fill: '#9AA3C7', fontWeight: '700' }),
      T.itext('NEW EPISODE EVERY MONDAY', { fontSize: 30, charSpacing: 300, left: w / 2, top: 2620, originX: 'center', fill: 'rgba(255,255,255,.4)', fontWeight: '600' })
    ]
  },

  /* ------------------------------------------------------------- Marketing */
  {
    id: 'flash-sale', name: 'Flash Sale', cat: 'Marketing', w: 1080, h: 1350, theme: 'Retail',
    bg: () => '#FF5A5F',
    make: (w, h) => [
      T.itext('48 HOURS ONLY', { fontSize: 26, charSpacing: 320, left: w / 2, top: 130, originX: 'center', fill: '#ffffff', fontWeight: '700' }),
      T.itext('FLASH', { fontFamily: 'Impact', fontSize: 210, left: w / 2, top: 250, originX: 'center', fill: '#F7C948' }),
      T.itext('SALE', { fontFamily: 'Impact', fontSize: 300, left: w / 2, top: 450, originX: 'center', fill: '#ffffff' }),
      T.itext('TODAY ONLY', { fontSize: 34, charSpacing: 240, left: w / 2, top: 800, originX: 'center', fill: '#14172A', fontWeight: '700' }),
      T.circle({ radius: 140, left: w - 180, top: 980, fill: '#14172A' }),
      T.itext('50%\nOFF', { fontSize: 46, left: w - 180, top: 980, originX: 'center', originY: 'center', fill: '#F7C948', textAlign: 'center', fontWeight: '800', lineHeight: 1.02 }),
      T.rect({ left: 0, top: h - 150, width: w, height: 150, fill: '#14172A' }),
      T.itext('SHOP THE SALE  →', { fontSize: 38, charSpacing: 140, left: w / 2, top: h - 102, originX: 'center', fill: '#ffffff', fontWeight: '700' })
    ]
  },
  {
    id: 'promo-code', name: 'Promo Code', cat: 'Marketing', w: 1080, h: 1080, theme: 'Offer',
    bg: () => '#F7C948',
    make: (w, h) => [
      T.rect({ left: 70, top: 120, width: 940, height: 840, rx: 24, ry: 24, fill: 'rgba(0,0,0,0)', stroke: '#14172A', strokeWidth: 3, strokeDashArray: [18, 14] }),
      T.itext('USE CODE AT CHECKOUT', { fontSize: 26, charSpacing: 240, left: w / 2, top: 220, originX: 'center', fill: '#14172A', fontWeight: '700' }),
      T.itext('KANVAS20', { fontFamily: 'Impact', fontSize: 190, left: w / 2, top: 380, originX: 'center', fill: '#14172A' }),
      T.itext('20% OFF', { fontSize: 54, left: w / 2, top: 610, originX: 'center', fill: '#14172A', fontWeight: '800' }),
      T.itext('YOUR FIRST ORDER', { fontSize: 30, charSpacing: 260, left: w / 2, top: 686, originX: 'center', fill: '#4A3D06', fontWeight: '700' }),
      T.itext('valid till Sunday', { fontSize: 24, left: w / 2, top: 850, originX: 'center', fill: '#5A4A10' })
    ]
  },
  {
    id: 'webinar', name: 'Webinar', cat: 'Marketing', w: 1920, h: 1080, theme: 'Education',
    bg: () => '#0E1226',
    make: (w, h) => [
      T.circle({ radius: 300, left: 1500, top: 560, fill: 'rgba(125,92,255,.35)' }),
      T.ring(1500, 560, 360, 'rgba(255,255,255,.15)', 2),
      T.path('M0 0 L0 130 L118 65 Z', { left: 1450, top: 496, fill: '#ffffff' }),
      T.itext('FREE LIVE SESSION', { fontSize: 28, charSpacing: 320, left: 140, top: 200, fill: '#00C2B2', fontWeight: '700' }),
      T.itext('BUILD A\nBRAND THAT\nSTICKS', { fontSize: 120, left: 136, top: 280, fill: '#ffffff', fontWeight: '800', lineHeight: 1.04 }),
      T.itext('THU · 18 DEC · 7 PM IST', { fontSize: 32, left: 140, top: 780, fill: '#9AA3C7' }),
      ...T.pill('SAVE MY SEAT', { left: 140, top: 900, align: 'left', fontSize: 30, charSpacing: 120, bg: '#7D5CFF', fill: '#ffffff', padX: 56 })
    ]
  },
  {
    id: 'app-launch', name: 'App Launch', cat: 'Marketing', w: 1080, h: 1920, theme: 'Product',
    bg: (w, h) => linearGradient(w, h, [['#4FACFE', 0], ['#00F2FE', 1]]),
    make: (w, h) => [
      T.itext('NOW ON IOS & ANDROID', { fontSize: 26, charSpacing: 260, left: w / 2, top: 260, originX: 'center', fill: '#ffffff', fontWeight: '700' }),
      T.itext('GET THE\nAPP', { fontFamily: 'Impact', fontSize: 210, left: w / 2, top: 380, originX: 'center', fill: '#ffffff', textAlign: 'center', lineHeight: 0.95 }),
      T.itext('Design anywhere.', { fontSize: 40, left: w / 2, top: 865, originX: 'center', fill: 'rgba(255,255,255,.9)' }),
      T.rect({ left: w / 2 - 220, top: 935, width: 440, height: 840, rx: 60, ry: 60, fill: '#ffffff' }),
      T.rect({ left: w / 2 - 196, top: 997, width: 392, height: 716, rx: 44, ry: 44, fill: '#0E1226' }),
      T.rect({ left: w / 2 - 60, top: 1017, width: 120, height: 16, rx: 8, ry: 8, fill: '#1E2440' }),
      T.circle({ radius: 74, left: w / 2, top: 1170, fill: '#00C2B2' }),
      T.itext('K', { fontSize: 80, fontWeight: '800', left: w / 2, top: 1170, originX: 'center', originY: 'center', fill: '#0E1226' }),
      T.rect({ left: w / 2 - 120, top: 1310, width: 240, height: 18, rx: 9, ry: 9, fill: 'rgba(255,255,255,.28)' }),
      T.rect({ left: w / 2 - 80, top: 1352, width: 160, height: 14, rx: 7, ry: 7, fill: 'rgba(255,255,255,.16)' }),
      T.rect({ left: w / 2 - 130, top: 1450, width: 260, height: 84, rx: 42, ry: 42, fill: '#7D5CFF' }),
      T.itext('START DESIGNING', { fontSize: 20, charSpacing: 120, left: w / 2, top: 1492, originX: 'center', fill: '#ffffff', fontWeight: '700' }),
      T.itext('Available on iOS & Android', { fontSize: 28, left: w / 2, top: 1820, originX: 'center', fill: 'rgba(255,255,255,.85)' })
    ]
  },
  {
    id: 'new-arrival', name: 'New Arrivals', cat: 'Marketing', w: 1080, h: 1350, theme: 'Fashion',
    bg: () => '#EDE3D2',
    make: (w, h) => [
      T.rule(60, 90, 960, 2, '#2B2620'),
      T.itext('SS26 COLLECTION', { fontSize: 26, charSpacing: 360, left: w / 2, top: 140, originX: 'center', fill: '#2B2620', fontWeight: '700' }),
      T.itext('NEW\nARRIVALS', { fontFamily: 'Georgia', fontSize: 168, left: w / 2, top: 260, originX: 'center', fill: '#2B2620', textAlign: 'center', lineHeight: 1.05 }),
      T.rule(w / 2 - 70, 710, 140, 3, '#2B2620'),
      T.rect({ left: w / 2 - 93, top: 800, width: 54, height: 54, fill: '#FF5A5F' }),
      T.rect({ left: w / 2 - 27, top: 800, width: 54, height: 54, fill: '#14172A' }),
      T.rect({ left: w / 2 + 39, top: 800, width: 54, height: 54, fill: '#54A0FF' }),
      ...T.pill('SHOP NOW', { left: w / 2, top: 930, fontSize: 30, charSpacing: 160, bg: '#14172A', fill: CREAM, padX: 70 }),
      T.itext('FREE SHIPPING OVER ₹1999', { fontSize: 22, charSpacing: 160, left: w / 2, top: 1260, originX: 'center', fill: '#6B6152', fontWeight: '600' })
    ]
  },
  {
    id: 'discount', name: 'Big Discount', cat: 'Marketing', w: 1080, h: 1080, theme: 'Offer',
    bg: () => '#14172A',
    make: (w, h) => [
      T.itext('MEMBERS ONLY', { fontSize: 22, charSpacing: 400, left: w / 2, top: 110, originX: 'center', fill: 'rgba(255,255,255,.45)', fontWeight: '600' }),
      T.ring(w / 2, 450, 330, '#F7C948', 6),
      T.itext('40%', { fontFamily: 'Impact', fontSize: 260, left: w / 2, top: 330, originX: 'center', fill: '#F7C948' }),
      T.itext('OFF EVERYTHING', { fontSize: 48, charSpacing: 160, left: w / 2, top: 690, originX: 'center', fill: '#ffffff', fontWeight: '700' }),
      T.itext('CODE: SAVE40', { fontSize: 32, charSpacing: 180, left: w / 2, top: 800, originX: 'center', fill: '#00C2B2', fontWeight: '700' }),
      T.itext('kanvas.studio', { fontSize: 22, left: w / 2, top: 960, originX: 'center', fill: 'rgba(255,255,255,.3)' })
    ]
  },
  {
    id: 'course', name: 'Masterclass', cat: 'Marketing', w: 1080, h: 1350, theme: 'Course',
    bg: () => '#0E1226',
    make: (w, h) => [
      T.rect({ left: 60, top: 60, width: 960, height: 1230, fill: 'rgba(0,0,0,0)', stroke: '#C9A227', strokeWidth: 2 }),
      T.itext('ONLINE COURSE', { fontSize: 24, charSpacing: 320, left: w / 2, top: 180, originX: 'center', fill: '#C9A227', fontWeight: '700' }),
      T.itext('MASTER\nCLASS', { fontFamily: 'Impact', fontSize: 190, left: w / 2, top: 260, originX: 'center', fill: '#ffffff', textAlign: 'center', lineHeight: 0.95 }),
      T.itext('DESIGN SYSTEMS', { fontSize: 38, charSpacing: 260, left: w / 2, top: 700, originX: 'center', fill: '#C9A227', fontWeight: '700' }),
      T.itext('12 LESSONS · 4 HOURS · LIFETIME ACCESS', { fontSize: 22, charSpacing: 120, left: w / 2, top: 770, originX: 'center', fill: '#9AA3C7' }),
      ...T.pill('ENROLL NOW', { left: w / 2, top: 900, fontSize: 28, charSpacing: 160, bg: '#C9A227', fill: '#0E1226', padX: 66 }),
      T.itext('kanvas.studio/course', { fontSize: 22, left: w / 2, top: 1210, originX: 'center', fill: 'rgba(255,255,255,.4)' })
    ]
  },
  {
    id: 'giveaway', name: 'Giveaway', cat: 'Marketing', w: 1080, h: 1080, theme: 'Promo',
    bg: () => '#FF9FF3',
    make: (w, h) => {
      const confetti = [
        [90, 110, '#F7C948', 26], [180, 70, '#14172A', 18], [930, 120, '#00C2B2', 22],
        [990, 240, '#F7C948', 16], [70, 520, '#ffffff', 20], [1000, 620, '#14172A', 24],
        [120, 900, '#F7C948', 18], [960, 880, '#ffffff', 22]
      ];
      return [
        ...confetti.map(([x, y, fill, size], i) => T.rect({ left: x, top: y, width: size, height: size, fill, angle: (i * 37) % 90 })),
        T.itext('GIVEAWAY', { fontFamily: 'Impact', fontSize: 200, left: w / 2, top: 250, originX: 'center', fill: '#14172A' }),
        T.itext('WIN A YEAR OF KANVAS PRO', { fontSize: 32, charSpacing: 140, left: w / 2, top: 460, originX: 'center', fill: '#14172A', fontWeight: '700' }),
        T.itext('3 WINNERS', { fontFamily: 'Impact', fontSize: 130, left: w / 2, top: 540, originX: 'center', fill: '#14172A' }),
        T.itext('ENDS SUNDAY · ENTER IN BIO', { fontSize: 28, charSpacing: 160, left: w / 2, top: 720, originX: 'center', fill: '#3A0F33', fontWeight: '600' }),
        T.rect({ left: 0, top: h - 140, width: w, height: 140, fill: '#14172A' }),
        T.itext('GOOD LUCK ✦', { fontSize: 40, charSpacing: 300, left: w / 2, top: h - 95, originX: 'center', fill: '#ffffff', fontWeight: '700' })
      ];
    }
  },
  {
    id: 'fb-ad', name: 'Facebook Ad', cat: 'Marketing', w: 1200, h: 628, theme: 'Ad',
    bg: () => '#0E1226',
    make: (w, h) => [
      T.itext('50% OFF\nEVERYTHING', { fontFamily: 'Impact', fontSize: 110, left: 70, top: 100, fill: '#ffffff', lineHeight: 1.02 }),
      T.itext('This weekend only.', { fontSize: 28, left: 74, top: 380, fill: '#9AA3C7' }),
      ...T.pill('SHOP NOW', { left: 72, top: 500, align: 'left', fontSize: 24, charSpacing: 140, bg: '#00C2B2', fill: '#0E1226', padX: 44 }),
      T.circle({ radius: 200, left: 980, top: 314, fill: '#F7C948' }),
      T.itext('SALE', { fontFamily: 'Impact', fontSize: 120, left: 980, top: 260, originX: 'center', fill: '#14172A', angle: -8 }),
      T.ring(980, 314, 250, 'rgba(255,255,255,.2)', 2)
    ]
  },
  /* ---------------------------------------------------------------- Events */
  {
    id: 'festival', name: 'Festival Poster', cat: 'Events', w: 1080, h: 1350, theme: 'Events',
    bg: () => '#FF5A5F',
    make: (w, h) => [
      T.circle({ radius: 430, left: w + 90, top: 120, fill: 'rgba(255,255,255,.12)' }),
      T.circle({ radius: 90, left: 120, top: 250, fill: 'rgba(255,255,255,.16)' }),
      T.itext('MUSIC · ART · FOOD', { fontSize: 30, charSpacing: 240, left: w / 2, top: 300, originX: 'center', fill: '#ffffff', fontWeight: '700' }),
      T.itext('FEST', { fontFamily: 'Impact', fontSize: 220, left: w / 2, top: 390, originX: 'center', fill: '#ffffff' }),
      T.itext('2026', { fontFamily: 'Impact', fontSize: 220, left: w / 2, top: 620, originX: 'center', fill: '#14172a' }),
      T.itext('3 DAYS  ·  24 ARTISTS  ·  DOWNTOWN', { fontSize: 26, charSpacing: 160, left: w / 2, top: 900, originX: 'center', fill: '#ffffff', fontWeight: '600' }),
      T.rect({ left: 0, top: h - 170, width: w, height: 170, fill: '#14172a' }),
      T.itext('GET TICKETS', { fontSize: 46, charSpacing: 200, left: w / 2, top: h - 120, originX: 'center', fill: '#ffffff', fontWeight: '700' })
    ]
  },
  {
    id: 'concert', name: 'Live Tonight', cat: 'Events', w: 1080, h: 1350, theme: 'Concert',
    bg: () => '#0B0B0F',
    make: (w, h) => [
      T.itext('LIVE', { fontSize: 40, charSpacing: 400, left: w / 2, top: 140, originX: 'center', fill: '#FF5A5F', fontWeight: '700' }),
      T.itext('TONIGHT', { fontFamily: 'Impact', fontSize: 190, left: w / 2, top: 210, originX: 'center', fill: '#ffffff' }),
      T.itext('SAT · 12 DEC · 8 PM', { fontSize: 40, left: w / 2, top: 450, originX: 'center', fill: '#F7C948', fontWeight: '600' }),
      T.dash(90, 530, 990, 530, 'rgba(255,255,255,.25)', 2, [10, 10]),
      T.itext('AARAV · MEERA · NOVA', { fontSize: 42, left: w / 2, top: 580, originX: 'center', fill: '#ffffff', fontWeight: '700' }),
      T.rect({ left: 90, top: 760, width: 900, height: 400, rx: 20, ry: 20, fill: '#14172A', stroke: 'rgba(255,255,255,.16)', strokeWidth: 2 }),
      T.itext('DOORS 7 PM', { fontSize: 36, left: 130, top: 800, fill: '#F7C948', fontWeight: '700' }),
      T.itext('THE WAREHOUSE · BANDRA', { fontSize: 30, left: 130, top: 870, fill: '#ffffff' }),
      T.itext('TICKETS FROM ₹499', { fontSize: 26, left: 130, top: 930, fill: '#9AA3C7' }),
      T.itext('18+ · LIMITED CAPACITY', { fontSize: 22, left: 130, top: 1080, fill: 'rgba(255,255,255,.35)' }),
      T.rect({ left: 800, top: 800, width: 8, height: 140, fill: '#ffffff' }),
      T.rect({ left: 818, top: 800, width: 4, height: 140, fill: '#ffffff' }),
      T.rect({ left: 832, top: 800, width: 12, height: 140, fill: '#ffffff' }),
      T.rect({ left: 854, top: 800, width: 5, height: 140, fill: '#ffffff' }),
      T.rect({ left: 868, top: 800, width: 9, height: 140, fill: '#ffffff' }),
      T.itext('LIVE', { fontSize: 24, charSpacing: 300, left: 130, top: 1240, fill: 'rgba(255,255,255,.4)' })
    ]
  },
  {
    id: 'workshop', name: 'Design Workshop', cat: 'Events', w: 1080, h: 1350, theme: 'Workshop',
    bg: () => CREAM,
    make: (w, h) => [
      T.itext('HANDS-ON · LIMITED SEATS', { fontSize: 24, charSpacing: 220, left: 90, top: 130, fill: '#2B2620', fontWeight: '700' }),
      T.itext('DESIGN\nWORKSHOP', { fontFamily: 'Impact', fontSize: 190, left: 86, top: 230, fill: '#2F5BFF', lineHeight: 0.95 }),
      T.circle({ radius: 120, left: w - 130, top: 150, fill: '#F7C948' }),
      T.itext('SAT 14 DEC', { fontSize: 30, left: 90, top: 700, fill: '#2B2620', fontWeight: '700' }),
      T.rule(90, 750, 900, 1, 'rgba(43,38,32,.2)'),
      T.itext('11 AM – 4 PM', { fontSize: 30, left: 90, top: 780, fill: '#2B2620', fontWeight: '700' }),
      T.rule(90, 830, 900, 1, 'rgba(43,38,32,.2)'),
      T.itext('STUDIO 9, BANDRA', { fontSize: 30, left: 90, top: 860, fill: '#2B2620', fontWeight: '700' }),
      T.rule(90, 910, 900, 1, 'rgba(43,38,32,.2)'),
      T.itext('₹1,499 · BRING YOUR LAPTOP', { fontSize: 24, left: 90, top: 950, fill: '#6B6152' }),
      ...T.pill('RESERVE A SPOT', { left: 90, top: 1120, align: 'left', fontSize: 28, charSpacing: 140, bg: '#14172A', fill: '#ffffff', padX: 64 }),
      T.itext('kanvas.studio/workshop', { fontSize: 22, left: 90, top: 1240, fill: '#8A8172' })
    ]
  },
  {
    id: 'conference', name: 'Conference', cat: 'Events', w: 1920, h: 1080, theme: 'Conference',
    bg: () => '#FFFFFF',
    make: (w, h) => [
      T.rect({ left: 1200, top: 0, width: 720, height: h, fill: '#14172A' }),
      T.itext('ANNUAL DESIGN CONFERENCE', { fontSize: 28, charSpacing: 240, left: 120, top: 180, fill: '#6C5CE7', fontWeight: '700' }),
      T.itext('SUMMIT\n2026', { fontFamily: 'Impact', fontSize: 200, left: 112, top: 250, fill: '#14172A', lineHeight: 0.92 }),
      T.itext('MUMBAI · 12–14 DEC', { fontSize: 34, left: 124, top: 760, fill: '#4B5168' }),
      ...T.pill('GET TICKETS', { left: 120, top: 880, align: 'left', fontSize: 28, charSpacing: 140, bg: '#14172A', fill: '#ffffff', padX: 60 }),
      T.circle({ radius: 90, left: 1180, top: 930, fill: '#F7C948' }),
      T.itext('SPEAKERS', { fontSize: 26, charSpacing: 320, left: 1280, top: 180, fill: '#00C2B2', fontWeight: '700' }),
      T.itext('AARAV SHARMA', { fontSize: 36, left: 1280, top: 270, fill: '#ffffff', fontWeight: '700' }),
      T.rule(1280, 330, 520, 1, 'rgba(255,255,255,.15)'),
      T.itext('MEERA IYER', { fontSize: 36, left: 1280, top: 400, fill: '#ffffff', fontWeight: '700' }),
      T.rule(1280, 460, 520, 1, 'rgba(255,255,255,.15)'),
      T.itext('NOVA KHAN', { fontSize: 36, left: 1280, top: 530, fill: '#ffffff', fontWeight: '700' }),
      T.rule(1280, 590, 520, 1, 'rgba(255,255,255,.15)'),
      T.itext('30+ TALKS · 12 WORKSHOPS · 3 DAYS', { fontSize: 22, charSpacing: 120, left: 1280, top: 720, fill: '#9AA3C7' }),
      T.itext('kanvas.studio/summit', { fontSize: 24, left: 1280, top: 920, fill: 'rgba(255,255,255,.45)' })
    ]
  },
  {
    id: 'birthday', name: 'Birthday Invite', cat: 'Events', w: 1080, h: 1350, theme: 'Party',
    bg: () => '#FFE8F0',
    make: (w, h) => [
      T.circle({ radius: 80, left: 170, top: 170, fill: '#FF8FB1' }),
      T.rect({ left: 166, top: 250, width: 3, height: 130, fill: 'rgba(58,34,48,.25)' }),
      T.circle({ radius: 62, left: 900, top: 130, fill: '#F7C948' }),
      T.rect({ left: 898, top: 192, width: 3, height: 110, fill: 'rgba(58,34,48,.25)' }),
      T.itext('YOU\'RE\nINVITED', { fontFamily: 'Georgia', fontSize: 150, left: w / 2, top: 300, originX: 'center', fill: '#3A2230', textAlign: 'center', lineHeight: 1.05 }),
      T.itext('TURNING 30', { fontSize: 40, charSpacing: 300, left: w / 2, top: 710, originX: 'center', fill: '#E0437A', fontWeight: '700' }),
      T.rule(w / 2 - 70, 790, 140, 3, '#3A2230'),
      T.itext('SAT 20 DEC · 7 PM', { fontSize: 34, left: w / 2, top: 840, originX: 'center', fill: '#3A2230' }),
      T.itext('12 ROSE LANE, BANDRA', { fontSize: 26, left: w / 2, top: 900, originX: 'center', fill: '#6B4A5B' }),
      T.itext('RSVP: 98200 11223', { fontSize: 24, left: w / 2, top: 1060, originX: 'center', fill: '#3A2230', fontWeight: '600' }),
      T.itext('CAKE · MUSIC · GOOD PEOPLE', { fontSize: 20, charSpacing: 240, left: w / 2, top: 1240, originX: 'center', fill: '#8A6A7A', fontWeight: '600' })
    ]
  },
  {
    id: 'wedding', name: 'Wedding Invite', cat: 'Events', w: 1500, h: 2100, theme: 'Wedding',
    bg: () => '#FBF7F0',
    make: (w, h) => [
      T.rect({ left: 80, top: 80, width: w - 160, height: h - 160, fill: 'rgba(0,0,0,0)', stroke: '#B08D57', strokeWidth: 3 }),
      T.itext('TOGETHER WITH THEIR FAMILIES', { fontSize: 24, charSpacing: 300, left: w / 2, top: 300, originX: 'center', fill: '#8A7350', fontWeight: '600' }),
      T.itext('Aarav\n& Meera', { fontFamily: 'Georgia', fontSize: 160, left: w / 2, top: 390, originX: 'center', fill: '#2E2A24', textAlign: 'center', lineHeight: 1.08 }),
      T.itext('REQUEST THE PLEASURE OF YOUR COMPANY', { fontSize: 22, charSpacing: 220, left: w / 2, top: 860, originX: 'center', fill: '#8A7350', fontWeight: '600' }),
      T.itext('12 · 12 · 2026', { fontSize: 54, charSpacing: 140, left: w / 2, top: 960, originX: 'center', fill: '#2E2A24', fontWeight: '600' }),
      T.itext('THE TAJ, MUMBAI  ·  6 PM', { fontSize: 26, left: w / 2, top: 1050, originX: 'center', fill: '#6B6154' }),
      T.ring(w / 2, 1400, 92, '#B08D57', 2),
      T.itext('A & M', { fontFamily: 'Georgia', fontSize: 46, left: w / 2, top: 1400, originX: 'center', originY: 'center', fill: '#8A7350' }),
      T.itext('DINNER & DANCING TO FOLLOW', { fontSize: 20, charSpacing: 260, left: w / 2, top: 1800, originX: 'center', fill: '#8A7350', fontWeight: '600' })
    ]
  },
  {
    id: 'baby-shower', name: 'Baby Shower', cat: 'Events', w: 1080, h: 1350, theme: 'Celebration',
    bg: () => '#D9F5EF',
    make: (w, h) => [
      T.circle({ radius: 90, left: 120, top: 140, fill: 'rgba(255,255,255,.85)' }),
      T.circle({ radius: 60, left: 200, top: 170, fill: 'rgba(255,255,255,.85)' }),
      T.circle({ radius: 75, left: w - 130, top: 120, fill: 'rgba(255,255,255,.85)' }),
      T.itext('BABY SHOWER', { fontSize: 26, charSpacing: 400, left: w / 2, top: 300, originX: 'center', fill: '#2B5A50', fontWeight: '700' }),
      T.itext('A little one', { fontFamily: 'Georgia', fontStyle: 'italic', fontSize: 96, left: w / 2, top: 380, originX: 'center', fill: '#1E3D36' }),
      T.itext('is on the way', { fontFamily: 'Georgia', fontSize: 96, left: w / 2, top: 500, originX: 'center', fill: '#1E3D36' }),
      T.itext('✦  ✦  ✦', { fontSize: 30, left: w / 2, top: 650, originX: 'center', fill: '#7FB3A6' }),
      T.itext('JOIN US FOR AN AFTERNOON OF LOVE', { fontSize: 20, charSpacing: 200, left: w / 2, top: 730, originX: 'center', fill: '#3E6B60', fontWeight: '600' }),
      T.itext('SAT 20 DEC · 3 PM', { fontSize: 34, left: w / 2, top: 820, originX: 'center', fill: '#1E3D36' }),
      T.itext('THE GARDEN ROOM, BANDRA', { fontSize: 26, left: w / 2, top: 880, originX: 'center', fill: '#3E6B60' }),
      T.itext('WITH LOVE, THE SHARMAS', { fontSize: 22, charSpacing: 200, left: w / 2, top: 1180, originX: 'center', fill: '#3E6B60', fontWeight: '600' })
    ]
  },

  /* -------------------------------------------------------------- Business */
  {
    id: 'pitch', name: 'Pitch Slide', cat: 'Business', w: 1920, h: 1080, theme: 'Startup',
    bg: () => '#0E1226',
    make: (w, h) => [
      T.circle({ radius: 330, left: w - 180, top: -40, fill: 'rgba(108,92,231,.35)' }),
      T.circle({ radius: 130, left: w - 430, top: 250, fill: 'rgba(0,194,178,.22)' }),
      T.itext('Q4  ·  2026', { fontSize: 26, charSpacing: 300, fill: '#00C2B2', left: 140, top: 260, fontWeight: '700' }),
      T.txt('Design that\nsells itself.', { fontSize: 118, lineHeight: 1.02, fontWeight: '800', fill: '#ffffff', width: 900, left: 140, top: 330 }),
      T.txt('One canvas for campaigns, decks and everything your brand ships.', { fontSize: 32, lineHeight: 1.5, fill: '#9aa3c7', width: 720, left: 144, top: 690 }),
      ...T.pill('GET STARTED', { left: 140, top: 880, align: 'left', fontSize: 27, charSpacing: 80, bg: '#7D5CFF', fill: '#ffffff', padX: 40, padY: 16 })
    ]
  },
  {
    id: 'card', name: 'Business Card', cat: 'Business', w: 1050, h: 600, theme: 'Identity',
    bg: () => '#101322',
    make: (w, h) => [
      T.rect({ left: 0, top: 0, width: 18, height: h, fill: '#00C2B2' }),
      T.itext('Aarav Sharma', { fontSize: 64, fontWeight: '700', fill: '#ffffff', left: 90, top: 168 }),
      T.itext('Product Designer', { fontSize: 26, fill: '#8b93b5', left: 92, top: 258 }),
      T.rect({ left: 92, top: 330, width: 90, height: 3, fill: '#00C2B2' }),
      T.itext('hello@kanvas.studio', { fontSize: 23, fill: '#c9cee6', left: 92, top: 392 }),
      T.itext('+91 98200 11223', { fontSize: 23, fill: '#c9cee6', left: 92, top: 434 }),
      T.circle({ radius: 78, left: w - 150, top: 130, fill: 'rgba(0,194,178,.16)' }),
      T.itext('K', { fontFamily: 'Arial', fontSize: 84, fontWeight: '800', fill: '#00C2B2', left: w - 150, top: 130, originX: 'center', originY: 'center' }),
      T.itext('kanvas.studio', { fontSize: 20, charSpacing: 200, fill: '#5a6285', left: w - 92, top: h - 74, originX: 'right' })
    ]
  },
  {
    id: 'resume', name: 'Resume', cat: 'Business', w: 1240, h: 1754, theme: 'CV',
    bg: () => '#FFFFFF',
    make: (w, h) => [
      T.rect({ left: 0, top: 0, width: 400, height: h, fill: '#14172A' }),
      T.circle({ radius: 92, left: 200, top: 220, fill: '#00C2B2' }),
      T.itext('AS', { fontSize: 56, fontWeight: '800', left: 200, top: 220, originX: 'center', originY: 'center', fill: '#14172A' }),
      T.itext('AARAV\nSHARMA', { fontSize: 52, left: 56, top: 380, fill: '#ffffff', fontWeight: '800', lineHeight: 1.12 }),
      T.itext('PRODUCT DESIGNER', { fontSize: 20, charSpacing: 220, left: 58, top: 545, fill: '#00C2B2', fontWeight: '700' }),
      T.rule(56, 620, 100, 2, 'rgba(255,255,255,.22)'),
      T.itext('hello@aarav.design', { fontSize: 20, left: 58, top: 680, fill: '#9AA3C7' }),
      T.itext('+91 98200 11223', { fontSize: 20, left: 58, top: 726, fill: '#9AA3C7' }),
      T.itext('aarav.design', { fontSize: 20, left: 58, top: 772, fill: '#9AA3C7' }),
      T.itext('Mumbai, India', { fontSize: 20, left: 58, top: 818, fill: '#9AA3C7' }),
      T.itext('SKILLS', { fontSize: 18, charSpacing: 300, left: 58, top: 940, fill: 'rgba(255,255,255,.45)', fontWeight: '700' }),
      T.itext('Product design', { fontSize: 19, left: 58, top: 1000, fill: '#C9CEE6' }),
      T.itext('Design systems', { fontSize: 19, left: 58, top: 1044, fill: '#C9CEE6' }),
      T.itext('Prototyping', { fontSize: 19, left: 58, top: 1088, fill: '#C9CEE6' }),
      T.itext('Figma · FigJam', { fontSize: 19, left: 58, top: 1132, fill: '#C9CEE6' }),
      T.itext('EXPERIENCE', { fontSize: 22, charSpacing: 320, left: 480, top: 180, fill: '#14172A', fontWeight: '700' }),
      T.itext('Senior Product Designer', { fontSize: 30, left: 480, top: 260, fill: '#14172A', fontWeight: '700' }),
      T.itext('Studio Nine  ·  2022 – Present', { fontSize: 21, left: 480, top: 306, fill: '#6B7280' }),
      T.txt('Led design for three flagship products and built the design system used by 40+ people.', { fontSize: 20, lineHeight: 1.5, width: 660, left: 480, top: 352, fill: '#3F4459' }),
      T.rule(480, 470, 660, 1, '#E3E6EF'),
      T.itext('Product Designer', { fontSize: 30, left: 480, top: 520, fill: '#14172A', fontWeight: '700' }),
      T.itext('Northwind  ·  2019 – 2022', { fontSize: 21, left: 480, top: 566, fill: '#6B7280' }),
      T.txt('Shipped onboarding and billing flows, lifting activation by 18%.', { fontSize: 20, lineHeight: 1.5, width: 660, left: 480, top: 612, fill: '#3F4459' }),
      T.rule(480, 730, 660, 1, '#E3E6EF'),
      T.itext('UI Designer', { fontSize: 30, left: 480, top: 780, fill: '#14172A', fontWeight: '700' }),
      T.itext('Pixelfarm  ·  2017 – 2019', { fontSize: 21, left: 480, top: 826, fill: '#6B7280' }),
      T.txt('Designed campaigns and landing pages for D2C brands.', { fontSize: 20, lineHeight: 1.5, width: 660, left: 480, top: 872, fill: '#3F4459' }),
      T.itext('EDUCATION', { fontSize: 22, charSpacing: 320, left: 480, top: 1080, fill: '#14172A', fontWeight: '700' }),
      T.itext('B.Des, IIT Bombay', { fontSize: 27, left: 480, top: 1150, fill: '#14172A', fontWeight: '600' }),
      T.itext('2013 – 2017', { fontSize: 20, left: 480, top: 1194, fill: '#6B7280' }),
      T.itext('aarav.design', { fontSize: 20, charSpacing: 200, left: 480, top: 1650, fill: '#9AA3C7' })
    ]
  },
  {
    id: 'letterhead', name: 'Letterhead', cat: 'Business', w: 1240, h: 1754, theme: 'Stationery',
    bg: () => '#FFFFFF',
    make: (w, h) => [
      T.circle({ radius: 34, left: 134, top: 110, fill: '#14172A' }),
      T.itext('K', { fontSize: 34, fontWeight: '800', left: 134, top: 110, originX: 'center', originY: 'center', fill: '#ffffff' }),
      T.itext('KANVAS STUDIO', { fontSize: 24, charSpacing: 240, left: 190, top: 96, fill: '#14172A', fontWeight: '700' }),
      T.txt('12 Market Lane, Mumbai\nhello@kanvas.studio', { fontSize: 18, lineHeight: 1.5, width: 300, left: w - 100, top: 92, originX: 'right', textAlign: 'right', fill: '#6B7280' }),
      T.rule(100, 210, 1040, 2, '#14172A'),
      T.itext('Dear friend,', { fontFamily: 'Georgia', fontSize: 40, left: 100, top: 380, fill: '#14172A' }),
      T.txt('Thank you for being part of Kanvas. We started with a simple idea: great design should feel effortless. Every template, every pixel and every shortcut in this app exists to help you make something you are proud of.', {
        fontFamily: 'Georgia', fontSize: 28, lineHeight: 1.7, width: 960, left: 100, top: 470, fill: '#2B2E3E'
      }),
      T.txt('If you ever get stuck, write back. A real person reads every reply.', {
        fontFamily: 'Georgia', fontSize: 28, lineHeight: 1.7, width: 960, left: 100, top: 800, fill: '#2B2E3E'
      }),
      T.itext('Warmly,', { fontFamily: 'Georgia', fontStyle: 'italic', fontSize: 32, left: 100, top: 1080, fill: '#2B2E3E' }),
      T.itext('Aarav Sharma', { fontFamily: 'Georgia', fontSize: 40, left: 100, top: 1140, fill: '#14172A' }),
      T.itext('Founder, Kanvas Studio', { fontSize: 21, left: 100, top: 1206, fill: '#6B7280' }),
      T.rule(100, 1560, 1040, 1, '#E3E6EF'),
      T.itext('kanvas.studio  ·  hello@kanvas.studio  ·  +91 98200 11223', { fontSize: 16, charSpacing: 100, left: 100, top: 1600, fill: '#9AA3C7' })
    ]
  },
  {
    id: 'logo', name: 'Monogram Logo', cat: 'Business', w: 1080, h: 1080, theme: 'Identity',
    bg: () => CREAM,
    make: (w, h) => [
      T.circle({ radius: 280, left: w / 2, top: 450, fill: '#14172A' }),
      T.itext('K', { fontSize: 300, fontWeight: '800', left: w / 2, top: 450, originX: 'center', originY: 'center', fill: '#F7F1E6' }),
      T.itext('KANVAS', { fontSize: 54, charSpacing: 600, left: w / 2, top: 790, originX: 'center', fill: '#14172A', fontWeight: '700' }),
      T.itext('STUDIO', { fontSize: 22, charSpacing: 700, left: w / 2, top: 880, originX: 'center', fill: '#6B6152', fontWeight: '600' }),
      T.circle({ radius: 9, left: w / 2 + 200, top: 795, fill: '#00C2B2' })
    ]
  },
  {
    id: 'linkedin-banner', name: 'LinkedIn Banner', cat: 'Business', w: 1584, h: 396, theme: 'Personal brand',
    bg: () => '#14172A',
    make: (w, h) => [
      T.rect({ left: 0, top: 0, width: 14, height: h, fill: '#00C2B2' }),
      T.itext('Design that sells.', { fontSize: 72, left: 90, top: 100, fill: '#ffffff', fontWeight: '800' }),
      T.itext('Kanvas Studio · Brand & product design', { fontSize: 26, left: 94, top: 215, fill: '#9AA3C7' }),
      ...T.pill('kanvas.studio', { left: 90, top: 300, align: 'left', fontSize: 22, charSpacing: 100, bg: '#00C2B2', fill: '#0E1226', padX: 36, padY: 14 }),
      T.ring(1450, 200, 160, 'rgba(0,194,178,.28)', 2),
      T.ring(1450, 200, 250, 'rgba(0,194,178,.12)', 2),
      T.circle({ radius: 26, left: 1380, top: 110, fill: '#F7C948' })
    ]
  },
  {
    id: 'x-header', name: 'X / Twitter Header', cat: 'Business', w: 1500, h: 500, theme: 'Personal brand',
    bg: (w, h) => linearGradient(w, h, [['#7D5CFF', 0], ['#00C2B2', 1]]),
    make: (w, h) => [
      T.itext('BUILD IN PUBLIC', { fontFamily: 'Impact', fontSize: 120, left: 76, top: 110, fill: '#ffffff' }),
      T.itext('Design tips, templates & teardowns every week.', { fontSize: 28, left: 80, top: 260, fill: 'rgba(255,255,255,.9)' }),
      T.itext('@kanvasstudio', { fontSize: 24, charSpacing: 300, left: 80, top: 380, fill: 'rgba(255,255,255,.75)', fontWeight: '600' }),
      T.itext('✦', { fontSize: 130, left: 1290, top: 190, fill: 'rgba(255,255,255,.85)' }),
      T.ring(1300, 260, 220, 'rgba(255,255,255,.18)', 2)
    ]
  },
  /* ------------------------------------------------------------------ Food */
  {
    id: 'menu', name: 'Coffee Menu', cat: 'Food', w: 1240, h: 1754, theme: 'Cafe',
    bg: () => '#F7F1E6',
    make: (w, h) => {
      const items = [['Espresso', '3.0'], ['Flat White', '4.5'], ['Cold Brew', '4.0'], ['Croissant', '3.5'], ['Cheesecake', '5.0']];
      const rows = [];
      items.forEach(([name, price], i) => {
        const y = 690 + i * 168;
        rows.push(T.itext(name, { fontFamily: 'Georgia', fontSize: 46, left: 140, top: y, fill: '#2c241b' }));
        rows.push(T.itext(price, { fontFamily: 'Georgia', fontSize: 46, left: w - 140, top: y, originX: 'right', fill: '#2c241b' }));
        rows.push(T.rect({ left: 140, top: y + 96, width: w - 280, height: 1, fill: 'rgba(44,36,27,.18)' }));
      });
      return [
        T.itext('THE DAILY', { fontSize: 26, charSpacing: 500, left: w / 2, top: 150, originX: 'center', fill: '#7a6a55', fontWeight: '700' }),
        T.itext('COFFEE', { fontFamily: 'Georgia', fontSize: 128, left: w / 2, top: 205, originX: 'center', fill: '#2c241b' }),
        T.itext('— est. 2019 —', { fontFamily: 'Georgia', fontSize: 30, left: w / 2, top: 380, originX: 'center', fill: '#7a6a55' }),
        T.itext('BREAKFAST  ·  ALL DAY', { fontSize: 26, charSpacing: 260, left: w / 2, top: 520, originX: 'center', fill: '#2c241b', fontWeight: '700' }),
        ...rows,
        T.itext('Open 7am – 6pm  ·  12 Market Lane', { fontSize: 24, left: w / 2, top: h - 150, originX: 'center', fill: '#7a6a55' })
      ];
    }
  },
  {
    id: 'coffee-promo', name: 'Coffee Promo', cat: 'Food', w: 1080, h: 1350, theme: 'Cafe',
    bg: () => '#3B2A20',
    make: (w, h) => [
      T.itext('FIRST SIP', { fontFamily: 'Georgia', fontSize: 150, left: w / 2, top: 280, originX: 'center', fill: CREAM }),
      T.itext('FREE', { fontFamily: 'Georgia', fontSize: 200, left: w / 2, top: 440, originX: 'center', fill: '#F7C948' }),
      T.itext('WITH ANY PASTRY', { fontSize: 30, charSpacing: 260, left: w / 2, top: 700, originX: 'center', fill: CREAM, fontWeight: '700' }),
      T.itext('MON–FRI · BEFORE 11 AM', { fontSize: 24, charSpacing: 140, left: w / 2, top: 770, originX: 'center', fill: 'rgba(247,241,230,.65)' }),
      T.ring(w / 2, 1000, 130, 'rgba(247,241,230,.25)', 2),
      T.itext('01', { fontFamily: 'Impact', fontSize: 110, left: w / 2, top: 1000, originX: 'center', originY: 'center', fill: CREAM }),
      T.rect({ left: 0, top: h - 140, width: w, height: 140, fill: CREAM }),
      T.itext('THE DAILY  ·  12 MARKET LANE', { fontSize: 24, charSpacing: 160, left: w / 2, top: h - 88, originX: 'center', fill: '#3B2A20', fontWeight: '700' })
    ]
  },
  {
    id: 'restaurant', name: 'Open Late', cat: 'Food', w: 1080, h: 1350, theme: 'Restaurant',
    bg: () => '#0B0B0F',
    make: (w, h) => [
      T.itext('EST. 2019', { fontSize: 22, charSpacing: 400, left: w / 2, top: 140, originX: 'center', fill: 'rgba(255,255,255,.4)', fontWeight: '600' }),
      T.itext('OPEN', { fontFamily: 'Impact', fontSize: 280, left: w / 2, top: 240, originX: 'center', fill: '#00C2B2' }),
      T.itext('LATE', { fontFamily: 'Impact', fontSize: 280, left: w / 2, top: 500, originX: 'center', fill: '#ffffff' }),
      T.itext('KITCHEN TILL 2 AM', { fontSize: 34, charSpacing: 300, left: w / 2, top: 860, originX: 'center', fill: '#9AA3C7', fontWeight: '600' }),
      T.ring(w - 70, 130, 230, 'rgba(0,194,178,.25)', 2),
      T.ring(w - 70, 130, 300, 'rgba(0,194,178,.1)', 2),
      T.rect({ left: 0, top: h - 140, width: w, height: 140, fill: '#00C2B2' }),
      T.itext('BOOK A TABLE · 98200 11223', { fontSize: 24, charSpacing: 140, left: w / 2, top: h - 88, originX: 'center', fill: '#0B0B0F', fontWeight: '700' })
    ]
  },
  {
    id: 'recipe', name: 'Recipe Card', cat: 'Food', w: 1080, h: 1350, theme: 'Recipe',
    bg: () => '#FFFFFF',
    make: (w, h) => [
      T.circle({ radius: 120, left: w - 100, top: 130, fill: '#FFE1D6' }),
      T.itext('RECIPE 01', { fontSize: 24, charSpacing: 360, left: 90, top: 110, fill: '#0F9B8E', fontWeight: '700' }),
      T.itext('15-MINUTE\nPASTA', { fontSize: 118, left: 86, top: 170, fill: '#14172A', fontWeight: '800', lineHeight: 1.0 }),
      T.rule(90, 470, 900, 2, '#14172A'),
      T.itext('INGREDIENTS', { fontSize: 22, charSpacing: 300, left: 90, top: 520, fill: '#6B7280', fontWeight: '700' }),
      T.itext('200g spaghetti', { fontSize: 26, left: 130, top: 580, fill: '#14172A' }),
      T.circle({ radius: 7, left: 100, top: 596, fill: '#0F9B8E' }),
      T.itext('2 cloves garlic, sliced', { fontSize: 26, left: 130, top: 636, fill: '#14172A' }),
      T.circle({ radius: 7, left: 100, top: 652, fill: '#0F9B8E' }),
      T.itext('1 can cherry tomatoes', { fontSize: 26, left: 130, top: 692, fill: '#14172A' }),
      T.circle({ radius: 7, left: 100, top: 708, fill: '#0F9B8E' }),
      T.itext('Olive oil · basil · parmesan', { fontSize: 26, left: 130, top: 748, fill: '#14172A' }),
      T.circle({ radius: 7, left: 100, top: 764, fill: '#0F9B8E' }),
      T.itext('METHOD', { fontSize: 22, charSpacing: 300, left: 90, top: 840, fill: '#6B7280', fontWeight: '700' }),
      T.txt('Boil the pasta. Sauté garlic in olive oil, add tomatoes and simmer for 8 minutes. Toss with pasta, basil and a handful of parmesan.', {
        fontSize: 26, lineHeight: 1.6, width: 880, left: 90, top: 900, fill: '#3F4459'
      }),
      T.itext('SERVES 2 · EASY · 15 MIN', { fontSize: 22, charSpacing: 240, left: 90, top: 1250, fill: '#14172A', fontWeight: '600' })
    ]
  },
  {
    id: 'bakery', name: 'Bakery', cat: 'Food', w: 1080, h: 1350, theme: 'Bakery',
    bg: () => '#FFE8D6',
    make: (w, h) => [
      T.circle({ radius: 110, left: 110, top: 140, fill: 'rgba(255,255,255,.6)' }),
      T.circle({ radius: 70, left: w - 120, top: 220, fill: 'rgba(255,255,255,.6)' }),
      T.itext('FRESH', { fontFamily: 'Impact', fontSize: 260, left: w / 2, top: 260, originX: 'center', fill: '#7A2E2E' }),
      T.itext('DAILY', { fontFamily: 'Impact', fontSize: 260, left: w / 2, top: 480, originX: 'center', fill: '#14172A' }),
      T.itext('BAKED AT 6 AM', { fontSize: 34, charSpacing: 300, left: w / 2, top: 790, originX: 'center', fill: '#4A2A1E', fontWeight: '700' }),
      T.itext('CROISSANTS · SOURDOUGH · CAKE', { fontSize: 24, charSpacing: 100, left: w / 2, top: 860, originX: 'center', fill: '#7A5A4A' }),
      ...T.pill('ORDER NOW', { left: w / 2, top: 1010, fontSize: 30, charSpacing: 160, bg: '#14172A', fill: '#FFE8D6', padX: 70 }),
      T.itext('THE DAILY BAKERY', { fontSize: 20, charSpacing: 400, left: w / 2, top: 1210, originX: 'center', fill: '#8A6A5A', fontWeight: '600' })
    ]
  },
  {
    id: 'recipe-pin', name: 'Recipe Pin', cat: 'Food', w: 1000, h: 1500, theme: 'Recipe',
    bg: () => CREAM,
    make: (w, h) => [
      T.itext('PIN WORTHY', { fontSize: 22, charSpacing: 400, left: w / 2, top: 110, originX: 'center', fill: '#0F9B8E', fontWeight: '700' }),
      T.itext('10-MINUTE\nDINNERS', { fontFamily: 'Georgia', fontSize: 120, left: w / 2, top: 220, originX: 'center', fill: '#2B2620', textAlign: 'center', lineHeight: 1.05 }),
      T.rule(w / 2 - 80, 520, 160, 3, '#2B2620'),
      T.itext('01  CHILI OIL NOODLES', { fontSize: 26, left: 120, top: 610, fill: '#2B2620', fontWeight: '700' }),
      T.rule(120, 656, 760, 1, 'rgba(43,38,32,.18)'),
      T.itext('02  TOMATO TOAST', { fontSize: 26, left: 120, top: 700, fill: '#2B2620', fontWeight: '700' }),
      T.rule(120, 746, 760, 1, 'rgba(43,38,32,.18)'),
      T.itext('03  LEMON PASTA', { fontSize: 26, left: 120, top: 790, fill: '#2B2620', fontWeight: '700' }),
      ...T.pill('SAVE FOR LATER', { left: w / 2, top: 960, fontSize: 26, charSpacing: 160, bg: '#2B2620', fill: CREAM, padX: 60 }),
      T.circle({ radius: 170, left: 120, top: 1300, fill: 'rgba(15,155,142,.12)' }),
      T.circle({ radius: 110, left: w - 100, top: 1250, fill: 'rgba(255,90,95,.12)' }),
      T.itext('THE KANVAS KITCHEN', { fontSize: 18, charSpacing: 400, left: w / 2, top: 1400, originX: 'center', fill: '#8A8172', fontWeight: '600' })
    ]
  },

  /* ------------------------------------------------------------- Education */
  {
    id: 'class-schedule', name: 'Class Schedule', cat: 'Education', w: 1240, h: 1754, theme: 'School',
    bg: () => '#F7F1E6',
    make: (w, h) => {
      const rows = [['MON', 'Intro to Type', '6–8 PM'], ['TUE', 'Colour Theory', '6–8 PM'], ['WED', 'Layout Lab', '7–9 PM'], ['THU', 'Brand Systems', '6–8 PM'], ['FRI', 'Critique Night', '7–9 PM']];
      const out = [
        T.rect({ left: 0, top: 0, width: 20, height: h, fill: '#2F5BFF' }),
        T.itext('WEEKLY\nSCHEDULE', { fontSize: 110, left: 90, top: 110, fill: '#2B2620', fontWeight: '800', lineHeight: 1.0 }),
        T.itext('STUDIO 9 · DEC 2026', { fontSize: 24, charSpacing: 260, left: 94, top: 380, fill: '#6B6152', fontWeight: '600' })
      ];
      rows.forEach(([day, name, time], i) => {
        const y = 520 + i * 170;
        out.push(T.itext(day, { fontSize: 30, left: 94, top: y, fill: '#2F5BFF', fontWeight: '800' }));
        out.push(T.itext(name, { fontSize: 28, left: 250, top: y, fill: '#2B2620', fontWeight: '600' }));
        out.push(T.itext(time, { fontSize: 24, left: w - 94, top: y + 3, originX: 'right', fill: '#6B6152' }));
        out.push(T.rule(94, y + 110, w - 188, 1, 'rgba(43,38,32,.18)'));
      });
      out.push(T.itext('ALL CLASSES AT STUDIO 9, BANDRA', { fontSize: 20, charSpacing: 200, left: 94, top: 1500, fill: '#8A8172', fontWeight: '600' }));
      out.push(T.itext('kanvas.studio/classes', { fontSize: 20, left: 94, top: 1560, fill: '#8A8172' }));
      return out;
    }
  },
  {
    id: 'how-to', name: 'How To', cat: 'Education', w: 1080, h: 1350, theme: 'Tutorial',
    bg: () => '#F7C948',
    make: (w, h) => [
      T.itext('HOW TO', { fontSize: 64, charSpacing: 200, left: 80, top: 120, fill: '#14172A', fontWeight: '700' }),
      T.itext('EDIT\nFASTER', { fontFamily: 'Impact', fontSize: 230, left: 76, top: 200, fill: '#14172A', lineHeight: 0.92 }),
      T.circle({ radius: 130, left: w - 130, top: 130, fill: '#14172A' }),
      T.itext('→', { fontSize: 120, left: w - 130, top: 130, originX: 'center', originY: 'center', fill: '#F7C948' }),
      T.itext('01  LEARN THE SHORTCUTS', { fontSize: 30, left: 84, top: 700, fill: '#14172A', fontWeight: '700' }),
      T.rule(84, 752, 900, 1, 'rgba(20,23,42,.25)'),
      T.itext('02  BUILD A TEMPLATE', { fontSize: 30, left: 84, top: 790, fill: '#14172A', fontWeight: '700' }),
      T.rule(84, 842, 900, 1, 'rgba(20,23,42,.25)'),
      T.itext('03  REUSE YOUR LAYERS', { fontSize: 30, left: 84, top: 880, fill: '#14172A', fontWeight: '700' }),
      T.rule(84, 932, 900, 1, 'rgba(20,23,42,.25)'),
      T.itext('04  EXPORT ONCE, POST EVERYWHERE', { fontSize: 30, left: 84, top: 970, fill: '#14172A', fontWeight: '700' }),
      ...T.pill('WATCH THE TUTORIAL', { left: 84, top: 1130, align: 'left', fontSize: 26, charSpacing: 120, bg: '#14172A', fill: '#F7C948', padX: 56 }),
      T.itext('KANVAS.STUDIO', { fontSize: 20, charSpacing: 400, left: 86, top: 1250, fill: 'rgba(20,23,42,.55)', fontWeight: '700' })
    ]
  },
  {
    id: 'study-notes', name: 'Study Notes', cat: 'Education', w: 1240, h: 1754, theme: 'Notes',
    bg: () => '#FFFDF7',
    make: (w, h) => {
      const out = [
        T.rect({ left: 150, top: 300, width: 2, height: 1260, fill: '#E8B4B4' }),
        T.itext('STUDY NOTES', { fontSize: 44, left: 190, top: 140, fill: '#14172A', fontWeight: '800' }),
        T.itext('SUBJECT / DATE', { fontSize: 22, charSpacing: 200, left: 192, top: 210, fill: '#8A8172' }),
        T.circle({ radius: 70, left: w - 120, top: 140, fill: 'rgba(47,91,255,.12)' })
      ];
      for (let i = 0; i < 16; i++) out.push(T.rule(130, 400 + i * 78, w - 200, 1, '#E4E0D5'));
      out.push(T.itext('01', { fontSize: 18, left: w - 120, top: 1620, fill: '#B9B4A8' }));
      return out;
    }
  },
  {
    id: 'book-cover', name: 'Book Cover', cat: 'Education', w: 1600, h: 2400, theme: 'Publishing',
    bg: () => '#0E1226',
    make: (w, h) => [
      T.rect({ left: 100, top: 100, width: 1400, height: 2200, fill: 'rgba(0,0,0,0)', stroke: 'rgba(255,255,255,.22)', strokeWidth: 2 }),
      T.itext('THE', { fontSize: 60, charSpacing: 600, left: w / 2, top: 380, originX: 'center', fill: 'rgba(255,255,255,.65)', fontWeight: '600' }),
      T.itext('QUIET', { fontFamily: 'Impact', fontSize: 330, left: w / 2, top: 500, originX: 'center', fill: '#ffffff' }),
      T.itext('EDGE', { fontFamily: 'Impact', fontSize: 330, left: w / 2, top: 900, originX: 'center', fill: '#00C2B2' }),
      T.rule(w / 2 - 80, 1600, 160, 4, '#00C2B2'),
      T.itext('A FIELD GUIDE TO\nFOCUSED WORK', { fontSize: 34, charSpacing: 200, left: w / 2, top: 1680, originX: 'center', fill: '#9AA3C7', textAlign: 'center', lineHeight: 1.5 }),
      T.itext('AARAV SHARMA', { fontSize: 44, charSpacing: 300, left: w / 2, top: 2080, originX: 'center', fill: '#ffffff', fontWeight: '600' }),
      T.circle({ radius: 280, left: w / 2, top: 1250, fill: 'rgba(125,92,255,.12)' })
    ]
  },

  /* -------------------------------------------------------------- Personal */
  {
    id: 'gratitude', name: 'Gratitude', cat: 'Personal', w: 1080, h: 1080, theme: 'Personal',
    bg: () => '#FFD6C9',
    make: (w, h) => [
      T.itext('GRATEFUL', { fontFamily: 'Georgia', fontSize: 150, left: w / 2, top: 320, originX: 'center', fill: '#3A2230' }),
      T.itext('for you', { fontFamily: 'Georgia', fontStyle: 'italic', fontSize: 120, left: w / 2, top: 500, originX: 'center', fill: '#B5485F' }),
      T.itext('♥', { fontSize: 90, left: w / 2, top: 690, originX: 'center', fill: '#C0392B' }),
      T.rule(w / 2 - 70, 830, 140, 2, '#3A2230'),
      T.itext('THANK YOU FOR BEING HERE', { fontSize: 22, charSpacing: 260, left: w / 2, top: 880, originX: 'center', fill: '#3A2230', fontWeight: '600' }),
      T.circle({ radius: 60, left: 90, top: 120, fill: 'rgba(255,255,255,.5)' }),
      T.circle({ radius: 40, left: w - 100, top: 940, fill: 'rgba(255,255,255,.5)' })
    ]
  },
  {
    id: 'travel', name: 'Wander More', cat: 'Personal', w: 1080, h: 1350, theme: 'Travel',
    bg: () => '#0E4D64',
    make: (w, h) => [
      T.circle({ radius: 120, left: w - 170, top: 160, fill: '#F7C948' }),
      T.ring(w - 170, 160, 180, 'rgba(255,255,255,.2)', 2),
      T.itext('WANDER', { fontFamily: 'Impact', fontSize: 240, left: w / 2, top: 320, originX: 'center', fill: '#ffffff' }),
      T.itext('MORE', { fontFamily: 'Impact', fontSize: 240, left: w / 2, top: 540, originX: 'center', fill: '#F7C948' }),
      T.itext('GOA · DEC 2026', { fontSize: 40, charSpacing: 300, left: w / 2, top: 830, originX: 'center', fill: '#ffffff', fontWeight: '600' }),
      T.itext('PACK LIGHT · GO FAR', { fontSize: 24, charSpacing: 260, left: w / 2, top: 1180, originX: 'center', fill: 'rgba(255,255,255,.65)', fontWeight: '600' }),
      T.ring(110, 1250, 300, 'rgba(255,255,255,.1)', 2),
      T.ring(w - 60, 1100, 240, 'rgba(255,255,255,.1)', 2)
    ]
  },
  {
    id: 'playlist', name: 'Playlist Cover', cat: 'Personal', w: 1080, h: 1080, theme: 'Music',
    bg: () => '#14172A',
    make: (w, h) => {
      const bars = [70, 130, 90, 170, 110, 200, 80, 150, 230, 120, 180, 90, 210, 140, 100, 190, 70, 150];
      const out = [
        T.itext('MORNING\nMIX', { fontSize: 150, left: 90, top: 200, fill: '#ffffff', fontWeight: '800', lineHeight: 1.05 }),
        T.itext('32 TRACKS · 2H 14M', { fontSize: 28, charSpacing: 100, left: 94, top: 620, fill: '#9AA3C7', fontWeight: '600' })
      ];
      bars.forEach((bh, i) => {
        out.push(T.rect({
          left: 90 + i * 46, top: 880 - bh, width: 26, height: bh, rx: 13, ry: 13,
          fill: i % 3 === 0 ? '#00C2B2' : i % 3 === 1 ? '#F7C948' : 'rgba(255,255,255,.35)'
        }));
      });
      out.push(...T.pill('PLAY', { left: 90, top: 960, align: 'left', fontSize: 26, charSpacing: 160, bg: '#00C2B2', fill: '#14172A', padX: 48, padY: 16 }));
      out.push(T.ring(w - 60, 90, 170, 'rgba(125,92,255,.3)', 2));
      return out;
    }
  },

  /* ---------------------------------------------------------------- Banner */
  {
    id: 'email-header', name: 'Email Header', cat: 'Banner', w: 1200, h: 400, theme: 'Email',
    bg: () => CREAM,
    make: (w, h) => [
      T.circle({ radius: 36, left: 110, top: 110, fill: '#14172A' }),
      T.itext('K', { fontSize: 34, fontWeight: '800', left: 110, top: 110, originX: 'center', originY: 'center', fill: CREAM }),
      T.itext('KANVAS', { fontSize: 24, charSpacing: 300, left: 160, top: 92, fill: '#14172A', fontWeight: '700' }),
      T.itext('NEW SEASON, NEW IDEAS', { fontFamily: 'Georgia', fontSize: 60, left: 70, top: 170, fill: '#2B2620' }),
      T.itext('Fresh templates for every platform.', { fontSize: 24, left: 72, top: 255, fill: '#6B6152' }),
      ...T.pill('EXPLORE', { left: 72, top: 330, align: 'left', fontSize: 20, charSpacing: 120, bg: '#14172A', fill: CREAM, padX: 40, padY: 14 }),
      T.circle({ radius: 140, left: 1060, top: 200, fill: '#FFD6C9' }),
      T.ring(1060, 200, 175, 'rgba(20,23,42,.12)', 2)
    ]
  },
  {
    id: 'web-banner', name: 'Web Banner', cat: 'Banner', w: 1920, h: 600, theme: 'Website',
    bg: (w, h) => linearGradient(w, h, [['#7D5CFF', 0], ['#00C2B2', 1]]),
    make: (w, h) => [
      T.itext('START\nDESIGNING', { fontFamily: 'Impact', fontSize: 150, left: 100, top: 90, fill: '#ffffff', lineHeight: 0.9 }),
      T.itext('Free templates for every platform.', { fontSize: 32, left: 104, top: 435, fill: 'rgba(255,255,255,.9)' }),
      ...T.pill('OPEN KANVAS', { left: 100, top: 530, align: 'left', fontSize: 24, charSpacing: 140, bg: '#ffffff', fill: '#14172A', padX: 50, padY: 16 }),
      T.ring(1580, 300, 260, 'rgba(255,255,255,.2)', 3),
      T.circle({ radius: 70, left: 1500, top: 150, fill: '#F7C948' }),
      T.itext('✦', { fontSize: 90, left: 1720, top: 380, fill: 'rgba(255,255,255,.6)' })
    ]
  },
  {
    id: 'pinterest', name: 'Pinterest Pin', cat: 'Banner', w: 1000, h: 1500, theme: 'Blog',
    bg: () => CREAM,
    make: (w, h) => [
      T.itext('10 TINY\nHABITS', { fontFamily: 'Georgia', fontSize: 130, left: w / 2, top: 230, originX: 'center', fill: '#2B2620', textAlign: 'center', lineHeight: 1.05 }),
      T.itext('THAT CHANGED MY LIFE', { fontSize: 26, charSpacing: 240, left: w / 2, top: 580, originX: 'center', fill: '#B5485F', fontWeight: '700' }),
      T.itext('01  MORNING LIGHT', { fontSize: 30, left: 120, top: 700, fill: '#2B2620', fontWeight: '700' }),
      T.rule(120, 748, 760, 1, 'rgba(43,38,32,.18)'),
      T.itext('02  ONE TAB AT A TIME', { fontSize: 30, left: 120, top: 790, fill: '#2B2620', fontWeight: '700' }),
      T.rule(120, 838, 760, 1, 'rgba(43,38,32,.18)'),
      T.itext('03  WALK DAILY', { fontSize: 30, left: 120, top: 880, fill: '#2B2620', fontWeight: '700' }),
      ...T.pill('SAVE THIS PIN', { left: w / 2, top: 1060, fontSize: 26, charSpacing: 160, bg: '#14172A', fill: CREAM, padX: 60 }),
      T.circle({ radius: 150, left: 120, top: 1300, fill: 'rgba(181,72,95,.1)' }),
      T.circle({ radius: 100, left: w - 110, top: 1240, fill: 'rgba(15,155,142,.12)' }),
      T.itext('THE KANVAS EDIT', { fontSize: 18, charSpacing: 400, left: w / 2, top: 1400, originX: 'center', fill: '#8A8172', fontWeight: '600' })
    ]
  },
  {
    id: 'ad-square', name: 'Square Ad', cat: 'Banner', w: 1200, h: 1200, theme: 'Ad',
    bg: () => '#54A0FF',
    make: (w, h) => [
      ...T.pill('NEW', { left: 90, top: 110, align: 'left', fontSize: 22, charSpacing: 260, bg: '#ffffff', fill: '#0E2A4A', padX: 34, padY: 12 }),
      T.itext('SPRING\nDROP', { fontFamily: 'Impact', fontSize: 190, left: 84, top: 220, fill: '#ffffff', lineHeight: 0.95 }),
      T.itext('UP TO 30% OFF', { fontSize: 44, charSpacing: 160, left: 88, top: 680, fill: '#0E2A4A', fontWeight: '700' }),
      T.rect({ left: 640, top: 640, width: 440, height: 440, rx: 30, ry: 30, fill: '#ffffff' }),
      T.circle({ radius: 100, left: 860, top: 790, fill: '#00C2B2' }),
      T.itext('30', { fontFamily: 'Impact', fontSize: 90, left: 860, top: 790, originX: 'center', originY: 'center', fill: '#0E2A4A' }),
      T.itext('SHOP NOW  →', { fontSize: 30, charSpacing: 140, left: 90, top: 1090, fill: '#ffffff', fontWeight: '700' })
    ]
  },
  {
    id: 'blog-header', name: 'Blog Header', cat: 'Banner', w: 1600, h: 600, theme: 'Editorial',
    bg: () => '#14172A',
    make: (w, h) => [
      T.itext('THE JOURNAL', { fontSize: 24, charSpacing: 400, left: 100, top: 100, fill: '#00C2B2', fontWeight: '700' }),
      T.itext('Design notes for\nrestless minds.', { fontSize: 90, left: 96, top: 160, fill: '#ffffff', fontWeight: '800', lineHeight: 1.1 }),
      T.itext('READ THE LATEST  →', { fontSize: 24, charSpacing: 160, left: 100, top: 480, fill: '#00C2B2', fontWeight: '600' }),
      T.circle({ radius: 220, left: 1350, top: 300, fill: 'rgba(125,92,255,.3)' }),
      T.ring(1350, 300, 280, 'rgba(255,255,255,.2)', 2),
      T.circle({ radius: 50, left: 1200, top: 140, fill: '#F7C948' })
    ]
  },
];

/* template thumbnails (rendered lazily, at panel size) --------------------- */
const _thumbCache = new Map();

function tplAspect(t) {
  return Math.min(1.7, Math.max(0.62, t.w / t.h));
}

function templateThumb(t) {
  if (_thumbCache.has(t.id)) return _thumbCache.get(t.id);
  let url = '';
  try {
    const maxSide = 360;
    const s = Math.min(1, maxSide / t.w, maxSide / t.h);
    const sc = new fabric.StaticCanvas(null, {
      width: Math.max(1, Math.round(t.w * s)),
      height: Math.max(1, Math.round(t.h * s)),
      enableRetinaScaling: false
    });
    sc.setZoom(s);
    sc.backgroundColor = t.bg(t.w, t.h);
    t.make(t.w, t.h).forEach(o => sc.add(o));
    sc.renderAll();
    url = sc.toDataURL({ format: 'png', multiplier: 1 });
    sc.dispose();
  } catch (e) {
    console.warn('thumb failed', t.id, e);
  }
  _thumbCache.set(t.id, url);
  return url;
}

const TEMPLATE_CATS = ['All', 'Instagram', 'Video', 'Marketing', 'Events', 'Business', 'Food', 'Education', 'Personal', 'Banner'];

function templatesIn(cat) {
  return cat && cat !== 'All' ? TEMPLATES.filter(t => t.cat === cat) : TEMPLATES;
}
