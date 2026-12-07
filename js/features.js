/* ============================================================================
   Kanvas — studio features
   Project history, offline background remover, PDF / PPTX / WebM export,
   object animations and animated present mode.
   ========================================================================== */
'use strict';

/* --------------------------------------------------------------- animation */
const FX_ANIM_DEFAULT = 700;
const FX_ANIMS = [
  { id: 'none', label: 'None', svg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="m6 18 12-12"/></svg>' },
  { id: 'fade', label: 'Fade', svg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" opacity=".28"/><circle cx="12" cy="12" r="4"/></svg>' },
  { id: 'up', label: 'Slide up', svg: '<svg viewBox="0 0 24 24"><path d="M12 20V6"/><path d="m6 12 6-6 6 6"/></svg>' },
  { id: 'down', label: 'Slide down', svg: '<svg viewBox="0 0 24 24"><path d="M12 4v14"/><path d="m6 12 6 6 6-6"/></svg>' },
  { id: 'left', label: 'Slide left', svg: '<svg viewBox="0 0 24 24"><path d="M20 12H6"/><path d="m12 6-6 6 6 6"/></svg>' },
  { id: 'right', label: 'Slide right', svg: '<svg viewBox="0 0 24 24"><path d="M4 12h14"/><path d="m12 6 6 6-6 6"/></svg>' },
  { id: 'zoom', label: 'Zoom', svg: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M11 8v6M8 11h6"/><path d="m16 16 4 4"/></svg>' },
  { id: 'pop', label: 'Pop', svg: '<svg viewBox="0 0 24 24"><path d="m12 3 2.3 6.2L21 12l-6.7 2.8L12 21l-2.3-6.2L3 12l6.7-2.8z"/></svg>' },
  { id: 'rotate', label: 'Rotate', svg: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-3-6.2"/><path d="M20 4v5h-5"/></svg>' }
];

const FX_TRANSITIONS = [
  { id: 'none', label: 'None' },
  { id: 'fade', label: 'Fade' },
  { id: 'slide', label: 'Slide' },
  { id: 'zoom', label: 'Zoom' }
];

const fxClamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fxEase = p => 1 - Math.pow(1 - p, 3);
const fxEaseOutBack = p => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};

function fxCaptureObjState(o) {
  return {
    left: o.left, top: o.top,
    scaleX: o.scaleX, scaleY: o.scaleY,
    angle: o.angle,
    opacity: o.opacity == null ? 1 : o.opacity,
    width: o.width, height: o.height
  };
}

function fxRestoreObjState(o, s) {
  o.set({
    left: s.left, top: s.top,
    scaleX: s.scaleX, scaleY: s.scaleY,
    angle: s.angle, opacity: s.opacity
  });
  o.setCoords();
}

/* p = 0 (start) … 1 (settled) */
function fxApplyAnimState(o, s, anim, p) {
  if (!anim || anim === 'none' || p >= 1) { fxRestoreObjState(o, s); return; }
  const q = 1 - p;
  const w = Math.abs((s.width || o.width || 100) * (s.scaleX || 1));
  const h = Math.abs((s.height || o.height || 100) * (s.scaleY || 1));
  const dist = Math.max(30, Math.min(w, h) * 0.55);
  let left = s.left, top = s.top;
  let sx = s.scaleX, sy = s.scaleY;
  let angle = s.angle, op = s.opacity;

  switch (anim) {
    case 'fade':
      op = s.opacity * p;
      break;
    case 'up':
      top = s.top - dist * q;
      op = s.opacity * Math.min(1, p * 1.5);
      break;
    case 'down':
      top = s.top + dist * q;
      op = s.opacity * Math.min(1, p * 1.5);
      break;
    case 'left':
      left = s.left - dist * q;
      op = s.opacity * Math.min(1, p * 1.5);
      break;
    case 'right':
      left = s.left + dist * q;
      op = s.opacity * Math.min(1, p * 1.5);
      break;
    case 'zoom': {
      const k = 0.72 + 0.28 * p;
      sx = s.scaleX * k; sy = s.scaleY * k;
      op = s.opacity * Math.min(1, p * 1.5);
      break;
    }
    case 'pop': {
      const k = 0.55 + 0.45 * fxEaseOutBack(p);
      sx = s.scaleX * k; sy = s.scaleY * k;
      op = s.opacity * Math.min(1, p * 2);
      break;
    }
    case 'rotate':
      angle = s.angle - 32 * q;
      op = s.opacity * Math.min(1, p * 1.4);
      break;
    default:
      break;
  }

  o.set({ left, top, scaleX: sx, scaleY: sy, angle, opacity: op });
  o.setCoords();
}

function fxApplyPageBg(sc, bg, opts = {}) {
  if (!bg || bg.kind === 'none' || bg.kind === 'transparent') {
    sc.backgroundColor = opts.white ? '#ffffff' : '';
  } else if (bg.kind === 'color') {
    sc.backgroundColor = bg.value;
  } else if (bg.kind === 'grad') {
    try { sc.backgroundColor = new fabric.Gradient(bg.value); }
    catch (e) { sc.backgroundColor = opts.white ? '#ffffff' : ''; }
  }
}

/* Render any page record to a data URL without touching the live editor. */
function fxRenderPage(page, opts = {}) {
  return new Promise(resolve => {
    const format = opts.format || 'png';
    const maxSide = opts.maxSide || 1600;
    const quality = opts.quality || 0.92;
    let sc = null;
    try {
      const s = Math.min(1, maxSide / Math.max(page.w, page.h));
      sc = new fabric.StaticCanvas(null, {
        width: Math.max(1, Math.round(page.w * s)),
        height: Math.max(1, Math.round(page.h * s)),
        enableRetinaScaling: false
      });
      sc.setZoom(s);
      sc.loadFromJSON(page.art || { objects: [] }, () => {
        try {
          fxApplyPageBg(sc, page.bg, { white: format === 'jpeg' });
          sc.renderAll();
          const w = sc.width, h = sc.height;
          const url = sc.toDataURL({ format, quality, multiplier: 1 });
          sc.dispose();
          resolve({ url, w, h });
        } catch (e) {
          if (sc) { try { sc.dispose(); } catch (_) { /* noop */ } }
          resolve({ url: '', w: 0, h: 0 });
        }
      });
    } catch (e) {
      if (sc) { try { sc.dispose(); } catch (_) { /* noop */ } }
      resolve({ url: '', w: 0, h: 0 });
    }
  });
}

async function fxRenderPages(pages, opts, progress) {
  const out = [];
  for (let i = 0; i < pages.length; i++) {
    if (progress) progress(i / pages.length, `Rendering page ${i + 1} of ${pages.length}…`);
    const img = await fxRenderPage(pages[i], opts);
    if (!img.url) throw new Error('Could not render page ' + (i + 1));
    out.push(img);
  }
  return out;
}

/* --------------------------------------------------------- background remover */
function fxCutBackground(el, tolerance) {
  const MAX = 2000;
  const nw = el.naturalWidth || el.width;
  const nh = el.naturalHeight || el.height;
  if (!nw || !nh) throw new Error('Image not ready');

  const s = Math.min(1, MAX / Math.max(nw, nh));
  const w = Math.max(1, Math.round(nw * s));
  const h = Math.max(1, Math.round(nh * s));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(el, 0, 0, w, h);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;

  const tol = Math.max(2, tolerance || 24);
  const tol2 = tol * tol * 3;
  const colors = [];

  const addCorner = (x, y) => {
    let r = 0, g = 0, b = 0, n = 0;
    for (let yy = y; yy < Math.min(y + 5, h); yy++) {
      for (let xx = x; xx < Math.min(x + 5, w); xx++) {
        const i = (yy * w + xx) * 4;
        if (d[i + 3] < 8) continue;
        r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
      }
    }
    if (n) colors.push([r / n, g / n, b / n]);
  };
  addCorner(0, 0);
  addCorner(Math.max(0, w - 5), 0);
  addCorner(0, Math.max(0, h - 5));
  addCorner(Math.max(0, w - 5), Math.max(0, h - 5));

  if (!colors.length) return c.toDataURL('image/png');

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);

  const match = (i, col) => {
    const p = i * 4;
    if (d[p + 3] < 8) return false;
    const dr = d[p] - col[0];
    const dg = d[p + 1] - col[1];
    const db = d[p + 2] - col[2];
    return dr * dr + dg * dg + db * db <= tol2;
  };

  const seed = col => {
    let head = 0, tail = 0;
    for (let x = 0; x < w; x++) {
      const i = x;
      if (!visited[i] && match(i, col)) { visited[i] = 1; queue[tail++] = i; }
    }
    for (let x = 0; x < w; x++) {
      const i = (h - 1) * w + x;
      if (!visited[i] && match(i, col)) { visited[i] = 1; queue[tail++] = i; }
    }
    for (let y = 0; y < h; y++) {
      const i = y * w;
      if (!visited[i] && match(i, col)) { visited[i] = 1; queue[tail++] = i; }
    }
    for (let y = 0; y < h; y++) {
      const i = y * w + w - 1;
      if (!visited[i] && match(i, col)) { visited[i] = 1; queue[tail++] = i; }
    }
    while (head < tail) {
      const i = queue[head++];
      d[i * 4 + 3] = 0;
      const x = i % w;
      const y = (i - x) / w;
      if (x > 0) {
        const j = i - 1;
        if (!visited[j] && match(j, col)) { visited[j] = 1; queue[tail++] = j; }
      }
      if (x < w - 1) {
        const j = i + 1;
        if (!visited[j] && match(j, col)) { visited[j] = 1; queue[tail++] = j; }
      }
      if (y > 0) {
        const j = i - w;
        if (!visited[j] && match(j, col)) { visited[j] = 1; queue[tail++] = j; }
      }
      if (y < h - 1) {
        const j = i + w;
        if (!visited[j] && match(j, col)) { visited[j] = 1; queue[tail++] = j; }
      }
    }
  };

  colors.forEach(seed);
  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

function fxRemoveImageBackground(o, tolerance = 24) {
  if (!o || o.type !== 'image') { toast('Select an image first'); return; }
  const el = o._element;
  if (!el || !(el.naturalWidth || el.width)) { toast('Image is still loading'); return; }
  const original = o.getSrc ? o.getSrc() : '';
  if (!o.kanvasOriginal && original) o.kanvasOriginal = original;
  toast('Removing background…');
  setTimeout(() => {
    try {
      const url = fxCutBackground(el, tolerance);
      o.setSrc(url, () => {
        o.kanvasBgRemoved = true;
        o.set('dirty', true);
        canvas.requestRenderAll();
        commit();
        renderProps();
        toast('Background removed');
      });
    } catch (e) {
      console.warn('bg remove failed', e);
      toast('Could not remove background — try a local image');
    }
  }, 30);
}

function fxRestoreImageBackground(o) {
  if (!o || !o.kanvasOriginal) return;
  const src = o.kanvasOriginal;
  o.setSrc(src, () => {
    o.kanvasBgRemoved = false;
    delete o.kanvasOriginal;
    o.set('dirty', true);
    canvas.requestRenderAll();
    commit();
    renderProps();
    toast('Original image restored');
  });
}

/* --------------------------------------------------------------------- PDF */
function fxAscii(str) { return new TextEncoder().encode(str); }

function fxBase64Bytes(dataUrl) {
  const comma = String(dataUrl).indexOf(',');
  const b64 = comma >= 0 ? String(dataUrl).slice(comma + 1) : String(dataUrl);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function fxPdfString(s) {
  return String(s || '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, '?');
}

function fxBuildPDF(images, title) {
  const parts = [];
  let offset = 0;
  const push = data => {
    const b = typeof data === 'string' ? fxAscii(data) : data;
    parts.push(b);
    offset += b.length;
    return b.length;
  };
  const offsets = [];
  const startObj = n => { offsets[n] = offset; push(`${n} 0 obj\n`); };
  const endObj = () => push('\nendobj\n');
  const obj = (n, body) => { startObj(n); push(body); endObj(); };

  push('%PDF-1.4\n');
  push(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));

  const n = images.length;
  const pageStart = 4;
  const pageObj = i => pageStart + i * 3;
  const contentObj = i => pageStart + i * 3 + 1;
  const imageObj = i => pageStart + i * 3 + 2;
  const total = 3 + n * 3;

  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Kids [${images.map((_, i) => `${pageObj(i)} 0 R`).join(' ')}] /Count ${n} >>`);
  obj(3, `<< /Title (${fxPdfString(title)}) /Producer (Kanvas) /Creator (Kanvas) >>`);

  images.forEach((img, i) => {
    const pw = +(img.w * 0.75).toFixed(2);
    const ph = +(img.h * 0.75).toFixed(2);
    const bytes = fxBase64Bytes(img.url);

    obj(pageObj(i), `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${imageObj(i)} 0 R >> >> /Contents ${contentObj(i)} 0 R >>`);

    const content = `q\n${pw} 0 0 ${ph} 0 0 cm\n/Im0 Do\nQ\n`;
    startObj(contentObj(i));
    push(`<< /Length ${content.length} >>\nstream\n`);
    push(content);
    push('endstream');
    endObj();

    startObj(imageObj(i));
    push(`<< /Type /XObject /Subtype /Image /Width ${img.w} /Height ${img.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);
    push(bytes);
    push('\nendstream');
    endObj();
  });

  const xref = offset;
  push(`xref\n0 ${total + 1}\n0000000000 65535 f \n`);
  for (let i = 1; i <= total; i++) {
    push(`${String(offsets[i] || 0).padStart(10, '0')} 00000 n \n`);
  }
  push(`trailer\n<< /Size ${total + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}

/* ------------------------------------------------------------ progress dialog */
function fxProgress(title, sub) {
  let cancelled = false;
  const card = openModal(`
    <h3>${esc(title)}</h3>
    <p class="modal-sub" id="fxProgText">${esc(sub || 'Working…')}</p>
    <div class="fx-progress"><i id="fxProgBar"></i></div>
    <div class="modal-actions"><button class="tb-btn ghost" id="fxProgCancel">Cancel</button></div>
  `);
  const bar = card.querySelector('#fxProgBar');
  const text = card.querySelector('#fxProgText');
  card.querySelector('#fxProgCancel').addEventListener('click', () => {
    cancelled = true;
    text.textContent = 'Cancelling…';
  });
  return {
    set(pct, msg) {
      if (bar) bar.style.width = `${Math.round(fxClamp(pct, 0, 1) * 100)}%`;
      if (msg && text) text.textContent = msg;
    },
    get cancelled() { return cancelled; },
    close() { closeModal(); }
  };
}

async function fxExportPDF(opts = {}) {
  saveCurrentPage();
  const pages = opts.pages || state.pages;
  if (!pages.length) { toast('No pages to export'); return null; }
  const progress = opts.progress || fxProgress('Exporting PDF', 'Preparing pages…');
  try {
    const maxSide = opts.high ? 2400 : 1600;
    const imgs = await fxRenderPages(pages, { format: 'jpeg', maxSide, quality: opts.high ? 0.94 : 0.88 },
      (p, t) => {
        if (progress.cancelled) throw new Error('fx-cancelled');
        progress.set(p * 0.82, t);
      });
    progress.set(0.9, 'Packing PDF…');
    const name = opts.name || $('#docName')?.value || 'design';
    const blob = fxBuildPDF(imgs, name);
    if (opts.returnBlob) { if (!opts.progress) progress.close(); return blob; }
    progress.set(1, 'Saving…');
    const url = URL.createObjectURL(blob);
    downloadLink(url, `${slug(name)}.pdf`);
    setTimeout(() => URL.revokeObjectURL(url), 15000);
    if (!opts.progress) progress.close();
    toast(`PDF exported · ${pages.length} page${pages.length === 1 ? '' : 's'}`);
    return blob;
  } catch (e) {
    if (progress.cancelled) {
      if (!opts.progress) progress.close();
      toast('PDF export cancelled');
      return null;
    }
    console.error(e);
    if (!opts.progress) progress.close();
    toast('PDF export failed');
    return null;
  }
}

/* -------------------------------------------------------------------- PPTX */
function fxXml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
  }[c]));
}

const FX_CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function fxCrc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = FX_CRC_TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

/* Minimal ZIP writer (store method) for a fully offline PPTX package. */
function fxZip(files) {
  const enc = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  const u16 = n => new Uint8Array([n & 255, (n >>> 8) & 255]);
  const u32 = n => new Uint8Array([n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]);
  const cat = (...arrs) => {
    const len = arrs.reduce((a, b) => a + b.length, 0);
    const out = new Uint8Array(len);
    let p = 0;
    arrs.forEach(a => { out.set(a, p); p += a.length; });
    return out;
  };
  const now = new Date();
  const time = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() & 63) >> 1);
  const date = (((now.getFullYear() - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);

  files.forEach(f => {
    const name = enc.encode(f.name);
    const data = f.data instanceof Uint8Array ? f.data : enc.encode(String(f.data));
    const crc = fxCrc32(data);
    const local = cat(
      u32(0x04034b50), u16(20), u16(0), u16(0), u16(time), u16(date),
      u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0), name
    );
    parts.push(local, data);
    central.push({ name, crc, size: data.length, offset });
    offset += local.length + data.length;
  });

  const cdStart = offset;
  central.forEach(c => {
    const h = cat(
      u32(0x02014b50), u16(20), u16(20), u16(0), u16(0), u16(time), u16(date),
      u32(c.crc), u32(c.size), u32(c.size), u16(c.name.length), u16(0), u16(0),
      u16(0), u16(0), u32(0), u32(c.offset), c.name
    );
    parts.push(h);
    offset += h.length;
  });

  const eocd = cat(
    u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length),
    u32(offset - cdStart), u32(cdStart), u16(0)
  );
  parts.push(eocd);
  return new Blob(parts, { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
}

function fxBuildPPTX(images, title) {
  const safeTitle = fxXml(title || 'Kanvas');
  const n = images.length;
  const first = images[0] || { w: 1080, h: 1080 };
  const maxEmu = 12192000;
  const ratio = first.w / first.h;
  const cx = Math.max(914400, ratio >= 1 ? maxEmu : Math.round(maxEmu * ratio));
  const cy = Math.max(914400, ratio >= 1 ? Math.round(maxEmu / ratio) : maxEmu);

  const slideOverrides = images.map((_, i) =>
    `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`
  ).join('');

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Default Extension="jpg" ContentType="image/jpeg"/>
<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>
<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>
<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>
${slideOverrides}
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`;

  const sldIds = images.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 2}"/>`).join('');
  const presentation = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" saveSubsetFonts="1">
<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>
<p:sldIdLst>${sldIds}</p:sldIdLst>
<p:sldSz cx="${cx}" cy="${cy}" type="custom"/>
<p:notesSz cx="6858000" cy="9144000"/>
</p:presentation>`;

  const presRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>
${images.map((_, i) => `<Relationship Id="rId${i + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${i + 1}.xml"/>`).join('')}
</Relationships>`;

  const emptyTree = `<p:spTree>
<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
</p:spTree>`;

  const master = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
<p:cSld>${emptyTree}</p:cSld>
<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>
<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>
<p:txStyles>
<p:titleStyle><a:lvl1pPr algn="l"><a:defRPr sz="4400" b="1"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mj-lt"/></a:defRPr></a:lvl1pPr></p:titleStyle>
<p:bodyStyle><a:lvl1pPr algn="l"><a:defRPr sz="1800"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/></a:defRPr></a:lvl1pPr></p:bodyStyle>
<p:otherStyle><a:lvl1pPr algn="l"><a:defRPr sz="1800"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/></a:defRPr></a:lvl1pPr></p:otherStyle>
</p:txStyles>
</p:sldMaster>`;

  const masterRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/>
</Relationships>`;

  const layout = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank" preserve="1">
<p:cSld name="Blank">${emptyTree}</p:cSld>
<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sldLayout>`;

  const layoutRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>
</Relationships>`;

  const theme = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Kanvas">
<a:themeElements>
<a:clrScheme name="Kanvas">
<a:dk1><a:srgbClr val="0A0A0A"/></a:dk1>
<a:lt1><a:srgbClr val="FFFFFF"/></a:lt1>
<a:dk2><a:srgbClr val="007BA7"/></a:dk2>
<a:lt2><a:srgbClr val="FFE4F1"/></a:lt2>
<a:accent1><a:srgbClr val="007BA7"/></a:accent1>
<a:accent2><a:srgbClr val="FF2D95"/></a:accent2>
<a:accent3><a:srgbClr val="3AA3C7"/></a:accent3>
<a:accent4><a:srgbClr val="FF6AB5"/></a:accent4>
<a:accent5><a:srgbClr val="0A0A0A"/></a:accent5>
<a:accent6><a:srgbClr val="5C6670"/></a:accent6>
<a:hlink><a:srgbClr val="007BA7"/></a:hlink>
<a:folHlink><a:srgbClr val="FF2D95"/></a:folHlink>
</a:clrScheme>
<a:fontScheme name="Kanvas">
<a:majorFont><a:latin typeface="Calibri Light"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont>
<a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont>
</a:fontScheme>
<a:fmtScheme name="Kanvas">
<a:fillStyleLst>
<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>
<a:solidFill><a:schemeClr val="phClr"><a:tint val="50000"/><a:satMod val="300000"/></a:schemeClr></a:solidFill>
<a:solidFill><a:schemeClr val="phClr"><a:shade val="50000"/><a:satMod val="200000"/></a:schemeClr></a:solidFill>
</a:fillStyleLst>
<a:lnStyleLst>
<a:ln w="9525" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/></a:ln>
<a:ln w="25400" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/></a:ln>
<a:ln w="38100" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/></a:ln>
</a:lnStyleLst>
<a:effectStyleLst>
<a:effectStyle><a:effectLst/></a:effectStyle>
<a:effectStyle><a:effectLst/></a:effectStyle>
<a:effectStyle><a:effectLst><a:outerShdw blurRad="57150" dist="19050" dir="5400000" algn="ctr" rotWithShape="0"><a:srgbClr val="000000"><a:alpha val="20000"/></a:srgbClr></a:outerShdw></a:effectLst></a:effectStyle>
</a:effectStyleLst>
<a:bgFillStyleLst>
<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>
<a:solidFill><a:schemeClr val="phClr"><a:tint val="95000"/><a:satMod val="170000"/></a:schemeClr></a:solidFill>
<a:solidFill><a:schemeClr val="phClr"><a:shade val="90000"/><a:satMod val="120000"/></a:schemeClr></a:solidFill>
</a:bgFillStyleLst>
</a:fmtScheme>
</a:themeElements>
<a:objectDefaults/>
<a:extraClrSchemeLst/>
</a:theme>`;

  const now = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  const core = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
<dc:title>${safeTitle}</dc:title>
<dc:creator>Kanvas</dc:creator>
<cp:lastModifiedBy>Kanvas</cp:lastModifiedBy>
<dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created>
<dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified>
</cp:coreProperties>`;

  const app = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
<Application>Kanvas</Application>
<Slides>${n}</Slides>
<PresentationFormat>Custom</PresentationFormat>
</Properties>`;

  const files = [
    { name: '[Content_Types].xml', data: contentTypes },
    { name: '_rels/.rels', data: rootRels },
    { name: 'docProps/core.xml', data: core },
    { name: 'docProps/app.xml', data: app },
    { name: 'ppt/presentation.xml', data: presentation },
    { name: 'ppt/_rels/presentation.xml.rels', data: presRels },
    { name: 'ppt/slideMasters/slideMaster1.xml', data: master },
    { name: 'ppt/slideMasters/_rels/slideMaster1.xml.rels', data: masterRels },
    { name: 'ppt/slideLayouts/slideLayout1.xml', data: layout },
    { name: 'ppt/slideLayouts/_rels/slideLayout1.xml.rels', data: layoutRels },
    { name: 'ppt/theme/theme1.xml', data: theme }
  ];

  images.forEach((img, i) => {
    const slide = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
<p:cSld><p:spTree>
<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
<p:pic>
<p:nvPicPr><p:cNvPr id="2" name="Page ${i + 1}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr>
<p:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>
<p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
</p:pic>
</p:spTree></p:cSld>
<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>`;
    files.push({ name: `ppt/slides/slide${i + 1}.xml`, data: slide });
    files.push({
      name: `ppt/slides/_rels/slide${i + 1}.xml.rels`,
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image${i + 1}.jpg"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`
    });
    files.push({ name: `ppt/media/image${i + 1}.jpg`, data: fxBase64Bytes(img.url) });
  });

  return fxZip(files);
}

async function fxExportPPTX(opts = {}) {
  saveCurrentPage();
  const pages = opts.pages || state.pages;
  if (!pages.length) { toast('No pages to export'); return null; }
  const progress = opts.progress || fxProgress('Exporting PowerPoint', 'Preparing slides…');
  try {
    const maxSide = opts.high ? 2400 : 1600;
    const imgs = await fxRenderPages(pages, { format: 'jpeg', maxSide, quality: opts.high ? 0.94 : 0.88 },
      (p, t) => {
        if (progress.cancelled) throw new Error('fx-cancelled');
        progress.set(p * 0.82, t);
      });
    progress.set(0.9, 'Packing PPTX…');
    const name = opts.name || $('#docName')?.value || 'design';
    const blob = fxBuildPPTX(imgs, name);
    if (opts.returnBlob) { if (!opts.progress) progress.close(); return blob; }
    progress.set(1, 'Saving…');
    const url = URL.createObjectURL(blob);
    downloadLink(url, `${slug(name)}.pptx`);
    setTimeout(() => URL.revokeObjectURL(url), 15000);
    if (!opts.progress) progress.close();
    toast(`PPTX exported · ${pages.length} slide${pages.length === 1 ? '' : 's'}`);
    return blob;
  } catch (e) {
    if (progress.cancelled) {
      if (!opts.progress) progress.close();
      toast('PPTX export cancelled');
      return null;
    }
    console.error(e);
    if (!opts.progress) progress.close();
    toast('PPTX export failed');
    return null;
  }
}

/* ------------------------------------------------------------------- video */
function fxVideoSupport() {
  if (typeof MediaRecorder === 'undefined') return null;
  if (!HTMLCanvasElement.prototype.captureStream) return null;
  const types = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  for (const t of types) {
    try { if (MediaRecorder.isTypeSupported(t)) return t; } catch (e) { /* noop */ }
  }
  return null;
}

/* Build an offscreen stage for one page, ready to render animation frames. */
function fxBuildStage(page, maxSide = 1600, animate = true) {
  return new Promise(resolve => {
    let sc = null;
    try {
      const s = Math.min(1, maxSide / Math.max(page.w, page.h));
      sc = new fabric.StaticCanvas(null, {
        width: Math.max(1, Math.round(page.w * s)),
        height: Math.max(1, Math.round(page.h * s)),
        enableRetinaScaling: false
      });
      sc.setZoom(s);
      sc.loadFromJSON(page.art || { objects: [] }, () => {
        try {
          fxApplyPageBg(sc, page.bg, { white: true });
          const items = sc.getObjects().map(o => ({
            o,
            orig: fxCaptureObjState(o),
            anim: animate ? (o.kanvasAnim || 'none') : 'none',
            dur: Math.max(120, Number(o.kanvasAnimDur) || FX_ANIM_DEFAULT),
            delay: Math.max(0, Number(o.kanvasAnimDelay) || 0)
          }));
          const duration = items.reduce((m, a) => a.anim !== 'none' ? Math.max(m, a.delay + a.dur) : m, 0);
          const w = sc.width, h = sc.height;
          resolve({
            sc, items, duration, w, h, page,
            dispose() { try { sc.dispose(); } catch (e) { /* noop */ } }
          });
        } catch (e) {
          console.warn('stage failed', e);
          try { sc.dispose(); } catch (_) { /* noop */ }
          resolve(null);
        }
      });
    } catch (e) {
      console.warn('stage failed', e);
      if (sc) { try { sc.dispose(); } catch (_) { /* noop */ } }
      resolve(null);
    }
  });
}

function fxStageFrame(stage, t) {
  stage.items.forEach(a => {
    if (a.anim === 'none') { fxRestoreObjState(a.o, a.orig); return; }
    const p = fxEase(fxClamp((t - a.delay) / a.dur, 0, 1));
    fxApplyAnimState(a.o, a.orig, a.anim, p);
  });
  stage.sc.renderAll();
  return stage.sc.lowerCanvasEl;
}

async function fxExportVideo(opts = {}) {
  const mime = fxVideoSupport();
  if (!mime) {
    toast('Video export is not supported in this browser');
    return null;
  }
  flush();
  saveCurrentPage();
  const pages = opts.pages || state.pages;
  if (!pages.length) { toast('No pages to export'); return null; }

  const maxSide = opts.maxSide || 1280;
  const hold = opts.hold == null ? 3 : opts.hold;
  const animate = opts.animate !== false;
  const first = pages[0];
  const scale = maxSide / Math.max(first.w, first.h);
  const cw = Math.max(2, Math.round(first.w * scale));
  const ch = Math.max(2, Math.round(first.h * scale));

  const cvs = document.createElement('canvas');
  cvs.width = cw; cvs.height = ch;
  const ctx = cvs.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, cw, ch);

  const stream = cvs.captureStream(30);
  let rec;
  try {
    rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: opts.bitrate || 6000000 });
  } catch (e) {
    console.error(e);
    stream.getTracks().forEach(t => t.stop());
    toast('Could not start the video recorder');
    return null;
  }

  const chunks = [];
  rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  const stopped = new Promise(resolve => { rec.onstop = resolve; });
  rec.start(100);

  const progress = opts.progress || null;
  let cancelled = false;

  try {
    for (let i = 0; i < pages.length; i++) {
      if (progress && progress.cancelled) { cancelled = true; break; }
      const stage = await fxBuildStage(pages[i], maxSide, animate);
      if (!stage) continue;
      const total = Math.max(400, (animate ? stage.duration : 0) + hold * 1000);
      const t0 = performance.now();
      await new Promise(resolve => {
        const tick = () => {
          if (progress && progress.cancelled) { cancelled = true; resolve(); return; }
          const t = performance.now() - t0;
          const frame = fxStageFrame(stage, animate ? Math.min(t, stage.duration) : 0);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cw, ch);
          ctx.drawImage(frame, Math.round((cw - frame.width) / 2), Math.round((ch - frame.height) / 2));
          if (progress) progress.set((i + Math.min(1, t / total)) / pages.length, `Recording page ${i + 1} of ${pages.length}…`);
          if (t < total) requestAnimationFrame(tick); else resolve();
        };
        tick();
      });
      stage.dispose();
      if (cancelled) break;
    }
  } catch (e) {
    console.error(e);
  }

  try { rec.stop(); } catch (e) { /* noop */ }
  await stopped;
  stream.getTracks().forEach(t => t.stop());

  if (cancelled) {
    toast('Video export cancelled');
    return null;
  }

  const blob = new Blob(chunks, { type: mime.split(';')[0] });
  if (opts.returnBlob) return blob;

  const name = opts.name || $('#docName')?.value || 'design';
  const url = URL.createObjectURL(blob);
  downloadLink(url, `${slug(name)}.webm`);
  setTimeout(() => URL.revokeObjectURL(url), 15000);
  toast(`Video exported · ${pages.length} page${pages.length === 1 ? '' : 's'}`);
  return blob;
}

/* ----------------------------------------------------------------- present */
let fxPresentToken = 0;
let fxPresentStage = null;

function fxStopPresent() {
  fxPresentToken++;
  if (fxPresentStage) {
    try { fxPresentStage.dispose(); } catch (e) { /* noop */ }
    fxPresentStage = null;
  }
}

async function fxPresentRender() {
  const overlay = $('#present');
  const img = $('#presentImg');
  const cvs = $('#presentCanvas');
  const ind = $('#presentPage');
  try { saveCurrentPage(); } catch (e) { /* noop */ }
  if (ind) ind.textContent = `${state.page + 1} / ${state.pages.length || 1}`;
  const prev = $('#presentPrev');
  const next = $('#presentNext');
  if (prev) prev.disabled = state.page <= 0;
  if (next) next.disabled = state.page >= state.pages.length - 1;

  const token = ++fxPresentToken;
  if (fxPresentStage) {
    try { fxPresentStage.dispose(); } catch (e) { /* noop */ }
    fxPresentStage = null;
  }
  if (!overlay || !img || !cvs) return;

  overlay.classList.remove('using-canvas');
  try { img.src = exportDataURL({ format: 'png', multiplier: 1 }); }
  catch (e) { /* noop */ }

  const page = curPage();
  if (!page) return;

  const stage = await fxBuildStage(page, 1600, true);
  if (!stage || token !== fxPresentToken) {
    if (stage) stage.dispose();
    return;
  }

  fxPresentStage = stage;
  cvs.width = stage.w;
  cvs.height = stage.h;
  cvs.dataset.transition = page.transition || 'none';
  const ctx = cvs.getContext('2d');
  overlay.classList.add('using-canvas');

  cvs.classList.remove('fx-page-in');
  void cvs.offsetWidth;
  cvs.classList.add('fx-page-in');

  const start = performance.now();
  const total = stage.duration + 450;
  const tick = () => {
    if (token !== fxPresentToken) return;
    const t = performance.now() - start;
    const frame = fxStageFrame(stage, Math.min(t, stage.duration));
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    ctx.drawImage(frame, 0, 0);
    if (t < total) requestAnimationFrame(tick);
    else if (fxPresentStage === stage) {
      stage.dispose();
      fxPresentStage = null;
    }
  };
  requestAnimationFrame(tick);
}

/* -------------------------------------------------------- animation preview */
let fxPreviewToken = 0;

function fxPreviewPageAnimation() {
  const items = canvas.getObjects().filter(o => o.kanvasAnim && o.kanvasAnim !== 'none');
  if (!items.length) { toast('No object animations on this page'); return; }
  fxPreviewObjects(items);
}

function fxPreviewObjects(list) {
  if (!list || !list.length) return;
  const token = ++fxPreviewToken;
  const states = list.map(o => ({
    o,
    orig: fxCaptureObjState(o),
    anim: (o.kanvasAnim && o.kanvasAnim !== 'none') ? o.kanvasAnim : 'fade',
    dur: Math.max(120, Number(o.kanvasAnimDur) || FX_ANIM_DEFAULT),
    delay: Math.max(0, Number(o.kanvasAnimDelay) || 0)
  }));
  const maxDur = states.reduce((m, s) => Math.max(m, s.delay + s.dur), 0);
  const start = performance.now();
  const tick = () => {
    if (token !== fxPreviewToken) {
      states.forEach(s => fxRestoreObjState(s.o, s.orig));
      canvas.requestRenderAll();
      return;
    }
    const t = performance.now() - start;
    states.forEach(s => {
      const p = fxEase(fxClamp((t - s.delay) / s.dur, 0, 1));
      fxApplyAnimState(s.o, s.orig, s.anim, p);
    });
    canvas.requestRenderAll();
    if (t < maxDur + 120) requestAnimationFrame(tick);
    else {
      states.forEach(s => fxRestoreObjState(s.o, s.orig));
      canvas.requestRenderAll();
    }
  };
  requestAnimationFrame(tick);
}

/* -------------------------------------------------------------- mobile more */
function fxOpenToolsSheet() {
  const tools = [
    ['pages', 'Pages'], ['uploads', 'Uploads'], ['bg', 'Background'], ['ai', 'AI'],
    ['anim', 'Animate'], ['history', 'History'], ['layers', 'Layers']
  ];
  const card = openModal(`
    <h3>More tools</h3>
    <p class="modal-sub">Editor ke saare panels ek jagah.</p>
    <div class="fx-tool-grid">
      ${tools.map(([id, label]) => `<button class="fx-tool-btn" data-tool="${id}">${icon(id)}<span>${label}</span></button>`).join('')}
    </div>
    <div class="modal-actions"><button class="tb-btn ghost" data-close>Close</button></div>
  `);
  card.querySelectorAll('[data-tool]').forEach(b => b.addEventListener('click', () => {
    closeModal();
    openTab(b.dataset.tool);
  }));
}

/* ------------------------------------------------------------------ history */
const FX_HISTORY_KEY = 'kanvas.history.v1';
const FX_HISTORY_MAX = 12;
const FX_HISTORY_BYTES = 1500000;
const fxHistThumbCache = new Map();

function fxHistRead() {
  try {
    const raw = localStorage.getItem(FX_HISTORY_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.filter(x => x && x.id && x.json) : [];
  } catch (e) {
    return [];
  }
}

function fxHistBytes(list) {
  const str = JSON.stringify(list);
  try { return new Blob([str]).size; } catch (e) { return str.length * 2; }
}

function fxHistWrite(list) {
  let trimmed = list.slice();
  while (trimmed.length > FX_HISTORY_MAX) trimmed.pop();
  while (trimmed.length > 1 && fxHistBytes(trimmed) > FX_HISTORY_BYTES) trimmed.pop();
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      localStorage.setItem(FX_HISTORY_KEY, JSON.stringify(trimmed));
      return trimmed;
    } catch (e) {
      if (trimmed.length <= 1) {
        try { localStorage.removeItem(FX_HISTORY_KEY); } catch (_) { /* noop */ }
        return [];
      }
      trimmed = trimmed.slice(0, Math.max(1, Math.floor(trimmed.length / 2)));
    }
  }
  return trimmed;
}

function fxHistSnapshot(label = 'Version', opts = {}) {
  let json;
  try {
    if (typeof flush === 'function') flush();
    json = JSON.stringify(serializeDoc({ save: false }));
  } catch (e) {
    return null;
  }
  if (!json || json.length < 30) return null;
  if (json.length * 2 > FX_HISTORY_BYTES * 0.9) {
    if (!opts.silent) toast('Version is too large to save on this device');
    return null;
  }

  const list = fxHistRead();
  if (list[0] && list[0].json === json) return list[0];

  let doc = null;
  try { doc = JSON.parse(json); } catch (e) { /* noop */ }
  const entry = {
    id: uid(),
    at: Date.now(),
    label: label || 'Version',
    name: (doc && doc.name) || $('#docName')?.value || 'Untitled design',
    pages: doc && doc.pages ? doc.pages.length : 1,
    size: json.length * 2,
    json
  };
  list.unshift(entry);
  const saved = fxHistWrite(list);
  if (!saved.length || saved[0].id !== entry.id) {
    if (!opts.silent) toast('Version is too large to save on this device');
    return null;
  }
  if (!opts.silent) toast('Version saved');
  return saved[0];
}

function fxHistDelete(id) {
  const list = fxHistRead().filter(x => x.id !== id);
  fxHistWrite(list);
  fxHistThumbCache.delete(id);
}

function fxHistClear() {
  try { localStorage.removeItem(FX_HISTORY_KEY); } catch (e) { /* noop */ }
  fxHistThumbCache.clear();
}

function fxHistRestore(id) {
  const entry = fxHistRead().find(x => x.id === id);
  if (!entry) { toast('Version not found'); return false; }
  let data;
  try { data = JSON.parse(entry.json); } catch (e) { toast('Version is corrupted'); return false; }
  fxHistSnapshot('Before restore', { silent: true });
  const ok = loadDoc(data, () => {
    toast('Version restored');
    try { autosave(); } catch (e) { /* noop */ }
    if (state.tab === 'history') renderPanel('history');
  });
  if (!ok) { toast('Could not restore this version'); return false; }
  if (document.body.classList.contains('view-home')) showEditor();
  return true;
}

function fxFormatBytes(n) {
  if (!n) return '0 KB';
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function fxFormatTime(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)} min ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} h ago`;
  return new Date(ts).toLocaleDateString();
}

function fxHistHTML() {
  const list = fxHistRead();
  const used = fxHistBytes(list);
  return `
    <div class="fx-hist-top">
      <span class="panel-label" style="margin:0">Versions <span class="tpl-count">${list.length}</span></span>
      <button class="mini-btn on" id="fxHistSave">Save version</button>
    </div>
    <div class="fx-storage"><i style="width:${Math.min(100, (used / FX_HISTORY_BYTES) * 100).toFixed(1)}%"></i></div>
    <p class="fx-hist-note">${fxFormatBytes(used)} of ${fxFormatBytes(FX_HISTORY_BYTES)} · automatic + manual snapshots</p>
    ${list.length ? `
      <div class="fx-hist-list">
        ${list.map(entry => `
          <div class="fx-hist-item">
            <div class="fx-hist-thumb"><img data-hist-thumb="${entry.id}" alt="" /></div>
            <div class="fx-hist-info">
              <strong>${esc(entry.name || 'Untitled design')}</strong>
              <span>${esc(entry.label || 'Version')} · ${entry.pages || 1} page${entry.pages === 1 ? '' : 's'}</span>
              <span class="fx-hist-time">${fxFormatTime(entry.at)} · ${fxFormatBytes(entry.size)}</span>
            </div>
            <div class="fx-hist-actions">
              <button data-hist-restore="${entry.id}" title="Restore this version">${icon('restore')}</button>
              <button data-hist-del="${entry.id}" title="Delete this version">${icon('trash')}</button>
            </div>
          </div>`).join('')}
      </div>
      <button class="mini-btn wide danger" id="fxHistClear" style="margin-top:10px">Clear all versions</button>
    ` : '<p class="empty-note">No versions yet. Click “Save version” to snapshot this design.</p>'}
  `;
}

function fxBindHistory(host, opts = {}) {
  const rerender = () => fxRenderHistoryInto(host, opts);
  host.querySelector('#fxHistSave')?.addEventListener('click', () => {
    const entry = fxHistSnapshot('Manual version');
    if (entry) rerender();
  });
  host.querySelectorAll('[data-hist-restore]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.histRestore;
    const ok = fxHistRestore(id);
    if (ok && opts.closeOnRestore) closeModal();
    else if (!opts.closeOnRestore) rerender();
  }));
  host.querySelectorAll('[data-hist-del]').forEach(b => b.addEventListener('click', () => {
    if (!window.confirm('Delete this version?')) return;
    fxHistDelete(b.dataset.histDel);
    rerender();
  }));
  host.querySelector('#fxHistClear')?.addEventListener('click', () => {
    if (!window.confirm('Clear all saved versions?')) return;
    fxHistClear();
    rerender();
  });

  const list = fxHistRead();
  const imgs = Array.from(host.querySelectorAll('img[data-hist-thumb]'));
  let i = 0;
  const step = () => {
    if (i >= imgs.length) return;
    const img = imgs[i++];
    const entry = list.find(x => x.id === img.dataset.histThumb);
    if (!entry) { step(); return; }
    if (fxHistThumbCache.has(entry.id)) {
      img.src = fxHistThumbCache.get(entry.id);
      img.classList.add('loaded');
      step();
      return;
    }
    let doc;
    try { doc = JSON.parse(entry.json); } catch (e) { step(); return; }
    const page = doc && doc.pages && doc.pages[0];
    if (!page) { step(); return; }
    fxRenderPage(page, { format: 'jpeg', maxSide: 180, quality: 0.7 }).then(r => {
      if (r.url && img.isConnected) {
        fxHistThumbCache.set(entry.id, r.url);
        img.src = r.url;
        img.classList.add('loaded');
      }
      step();
    });
  };
  setTimeout(step, 30);
}

function fxRenderHistoryInto(host, opts = {}) {
  if (!host) return;
  host.innerHTML = fxHistHTML();
  fxBindHistory(host, opts);
}

function renderHistoryPanel(body) {
  body.innerHTML = '<div id="fxHistHost"></div>';
  fxRenderHistoryInto(body.querySelector('#fxHistHost'));
}

function fxOpenProjectsModal() {
  const card = openModal(`
    <h3>Projects &amp; versions</h3>
    <p class="modal-sub">Har version is device par save hota hai. Restore karke wapas ja sakte ho.</p>
    <div id="fxProjHost"></div>
    <div class="modal-actions">
      <button class="tb-btn ghost" data-close>Close</button>
      <button class="tb-btn primary" id="fxProjOpen">Open editor</button>
    </div>
  `);
  fxRenderHistoryInto(card.querySelector('#fxProjHost'), { closeOnRestore: true });
  card.querySelector('#fxProjOpen').addEventListener('click', () => {
    closeModal();
    showEditor();
  });
}

/* ------------------------------------------------------------ animate panel */
function renderAnimPanel(body) {
  const objs = canvas.getActiveObjects();
  const o = objs.length === 1 ? objs[0] : (objs[0] || null);
  const anim = o ? (o.kanvasAnim || 'none') : 'none';
  const dur = o ? (Number(o.kanvasAnimDur) || FX_ANIM_DEFAULT) : FX_ANIM_DEFAULT;
  const delay = o ? (Number(o.kanvasAnimDelay) || 0) : 0;
  const page = curPage();
  const trans = (page && page.transition) || 'none';

  body.innerHTML = `
    <div class="panel-section">
      <div class="panel-label">Object animation</div>
      ${objs.length === 0
        ? '<p class="empty-note">Select an object on the canvas to animate it.</p>'
        : objs.length > 1
          ? `<p class="empty-note">${objs.length} objects selected — pick a preset to animate them together.</p>`
          : ''}
      <div class="fx-anim-grid">
        ${FX_ANIMS.map(a => `<button class="fx-anim-btn ${anim === a.id ? 'on' : ''}" data-anim="${a.id}" title="${a.label}">${a.svg}<span>${a.label}</span></button>`).join('')}
      </div>
      <div class="range-row" style="margin-top:12px">
        <span class="fx-range-label">DURATION</span>
        <input type="range" id="fxAnimDur" min="200" max="3000" step="50" value="${dur}">
        <span class="range-val" id="fxAnimDurVal">${dur}ms</span>
      </div>
      <div class="range-row" style="margin-top:8px">
        <span class="fx-range-label">DELAY</span>
        <input type="range" id="fxAnimDelay" min="0" max="3000" step="50" value="${delay}">
        <span class="range-val" id="fxAnimDelayVal">${delay}ms</span>
      </div>
      <div class="btn-row" style="margin-top:12px">
        <button class="mini-btn" id="fxAnimPreview" ${objs.length ? '' : 'disabled'}>${icon('play')} Preview</button>
        <button class="mini-btn" id="fxAnimClear" ${objs.length ? '' : 'disabled'}>Clear</button>
      </div>
    </div>

    <div class="panel-section">
      <div class="panel-label">Page transition</div>
      <div class="seg">
        ${FX_TRANSITIONS.map(t => `<button data-transition="${t.id}" class="${trans === t.id ? 'on' : ''}">${t.label}</button>`).join('')}
      </div>
      <p class="empty-note">Used when moving between pages in Present mode.</p>
    </div>

    <div class="panel-section">
      <div class="panel-label">Playback</div>
      <div class="btn-row">
        <button class="mini-btn" id="fxAnimPlayPage">${icon('play')} Preview page</button>
        <button class="mini-btn" id="fxAnimPresent">${icon('anim')} Present</button>
      </div>
      <button class="mini-btn wide" id="fxAnimVideo" style="margin-top:8px">${icon('video')} Export video…</button>
      <p class="empty-note">Video export records the whole deck as WebM, with every object animation included.</p>
    </div>
  `;

  body.querySelectorAll('[data-anim]').forEach(b => b.addEventListener('click', () => {
    const list = canvas.getActiveObjects();
    if (!list.length) { toast('Select an object first'); return; }
    const id = b.dataset.anim;
    list.forEach(obj => {
      obj.kanvasAnim = id;
      if (id !== 'none') {
        if (!obj.kanvasAnimDur) obj.kanvasAnimDur = FX_ANIM_DEFAULT;
        if (obj.kanvasAnimDelay == null) obj.kanvasAnimDelay = 0;
      }
    });
    commit();
    renderAnimPanel(body);
    toast(id === 'none' ? 'Animation removed' : 'Animation applied');
  }));

  const durEl = body.querySelector('#fxAnimDur');
  durEl.addEventListener('input', () => {
    const v = Number(durEl.value);
    body.querySelector('#fxAnimDurVal').textContent = `${v}ms`;
    canvas.getActiveObjects().forEach(obj => { obj.kanvasAnimDur = v; });
    commit();
  });

  const delayEl = body.querySelector('#fxAnimDelay');
  delayEl.addEventListener('input', () => {
    const v = Number(delayEl.value);
    body.querySelector('#fxAnimDelayVal').textContent = `${v}ms`;
    canvas.getActiveObjects().forEach(obj => { obj.kanvasAnimDelay = v; });
    commit();
  });

  body.querySelector('#fxAnimPreview').addEventListener('click', () => {
    const list = canvas.getActiveObjects();
    if (!list.length) { toast('Select an object first'); return; }
    fxPreviewObjects(list);
  });

  body.querySelector('#fxAnimClear').addEventListener('click', () => {
    canvas.getActiveObjects().forEach(obj => { obj.kanvasAnim = 'none'; });
    commit();
    renderAnimPanel(body);
    toast('Animation removed');
  });

  body.querySelectorAll('[data-transition]').forEach(b => b.addEventListener('click', () => {
    const p = curPage();
    if (p) p.transition = b.dataset.transition;
    try { autosave(); } catch (e) { /* noop */ }
    renderAnimPanel(body);
    toast('Page transition updated');
  }));

  body.querySelector('#fxAnimPlayPage').addEventListener('click', fxPreviewPageAnimation);
  body.querySelector('#fxAnimPresent').addEventListener('click', present);
  body.querySelector('#fxAnimVideo').addEventListener('click', () => openExportModal('video'));
}

/* --------------------------------------------------------------------- init */
function fxInitFeatures() {
  if (!TABS.some(t => t.id === 'anim')) TABS.push({ id: 'anim', label: 'Animate' });
  if (!TABS.some(t => t.id === 'history')) TABS.push({ id: 'history', label: 'History' });

  const rail = $('#rail');
  if (rail) {
    ['anim', 'history'].forEach(id => {
      if (rail.querySelector(`[data-tab="${id}"]`)) return;
      const meta = TABS.find(t => t.id === id);
      const b = document.createElement('button');
      b.className = 'rail-item';
      b.dataset.tab = id;
      b.title = meta.label;
      b.innerHTML = `${icon(id)}<span>${meta.label}</span>`;
      b.addEventListener('click', () => openTab(id));
      rail.appendChild(b);
    });
  }

  const nav = $('#mobileNav');
  if (nav && !nav.querySelector('[data-act="more"]')) {
    const b = document.createElement('button');
    b.className = 'mnav-item';
    b.dataset.act = 'more';
    b.innerHTML = `${icon('dots')}<span>More</span>`;
    b.addEventListener('click', fxOpenToolsSheet);
    const accent = nav.querySelector('[data-act="download"]');
    nav.insertBefore(b, accent || null);
  }

  /* Animated present mode replaces the flat image renderer. */
  presentRender = fxPresentRender;

  const origClosePresent = closePresent;
  closePresent = function () {
    fxStopPresent();
    return origClosePresent.apply(this, arguments);
  };

  const origShowHome = showHome;
  showHome = function () {
    try { fxHistSnapshot('Before leaving editor', { silent: true }); } catch (e) { /* noop */ }
    return origShowHome.apply(this, arguments);
  };

  const origApplyTemplate = applyTemplate;
  applyTemplate = function (t) {
    try {
      if (state.pages.some(p => p.art && p.art.objects && p.art.objects.length)) {
        fxHistSnapshot('Before template', { silent: true });
      }
    } catch (e) { /* noop */ }
    return origApplyTemplate.apply(this, arguments);
  };

  const origNewBlank = newBlank;
  newBlank = function () {
    try {
      if (state.pages.some(p => p.art && p.art.objects && p.art.objects.length)) {
        fxHistSnapshot('Before new design', { silent: true });
      }
    } catch (e) { /* noop */ }
    return origNewBlank.apply(this, arguments);
  };

  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) fxStopPresent();
  });

  setInterval(() => {
    if (document.body.classList.contains('view-home')) return;
    if (!state.pages.length) return;
    fxHistSnapshot('Auto', { silent: true });
  }, 5 * 60 * 1000);

  updateTabUI();
  setTimeout(() => {
    try { fxHistSnapshot('Session start', { silent: true }); } catch (e) { /* noop */ }
  }, 1500);
}

fxInitFeatures();
