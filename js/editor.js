/* ============================================================================
   Kanvas — editor engine: canvas, history, objects, snapping, export
   ========================================================================== */
'use strict';

/* ------------------------------------------------------------ canvas setup */
const canvas = new fabric.Canvas('c', {
  width: 1080,
  height: 1080,
  backgroundColor: '#ffffff',
  preserveObjectStacking: true,
  selection: true,
  selectionColor: 'rgba(255,45,149,.10)',
  selectionBorderColor: '#ff2d95',
  selectionLineWidth: 1.4,
  controlsAboveOverlay: true
});

fabric.Object.prototype.set({
  borderColor: '#ff2d95',
  cornerColor: '#ffffff',
  cornerStrokeColor: '#ff2d95',
  cornerSize: 12,
  cornerStyle: 'circle',
  transparentCorners: false,
  borderScaleFactor: 1.6,
  padding: 0,
  strokeUniform: true
});
fabric.Object.prototype.setControlsVisibility({ mtr: true });

const state = {
  w: 1080,
  h: 1080,
  zoom: 1,
  fit: true,
  tab: 'templates',
  tplCat: 'All',
  uploads: [],
  pages: [],
  page: 0,
  silent: false,
  colorIdx: 0
};

const AUTOSAVE_KEY = 'kanvas.autosave.v1';
const VIVID = ['#0a0a0a', '#007ba7', '#ff2d95', '#3aa3c7', '#ff6ab5', '#ff9f43', '#006387', '#10ac84', '#ffe4f1', '#5c6670'];
/* Custom object props that must survive capture, undo, autosave and export. */
const KANVAS_PROPS = ['name', 'kanvasAnim', 'kanvasAnimDur', 'kanvasAnimDelay', 'kanvasBgRemoved', 'kanvasOriginal'];

/* ------------------------------------------------------------------- pages */
function curPage() {
  return state.pages[state.page] || null;
}

/* One page's undo entry — same shape as a v1 project file. */
function pageSnapshotString(p) {
  return JSON.stringify({
    app: 'kanvas', v: 1,
    name: $('#docName')?.value || '',
    page: { w: p.w, h: p.h },
    bg: p.bg,
    art: p.art
  });
}

function seedPageHistory(p) {
  p.history = [pageSnapshotString(p)];
  p.hi = 0;
}

/* Keep auto-generated "Page N" labels matching their position. */
function renumberAutoPages() {
  state.pages.forEach((p, i) => {
    if (/^Page \d+$/.test(p.name)) p.name = `Page ${i + 1}`;
  });
}

/* Pull the live canvas into the current page record. */
function capturePage() {
  const p = curPage();
  if (!p) return;
  p.w = state.w;
  p.h = state.h;
  p.bg = bgDescriptor();
  try { p.art = canvas.toJSON(KANVAS_PROPS); } catch (e) { console.warn('capture failed', e); }
}

/* Store the canvas before leaving a page, so switching never loses edits. */
function saveCurrentPage() {
  flush();
  const p = curPage();
  if (!p) return;
  capturePage();
  const str = pageSnapshotString(p);
  if (p.history[p.hi] !== str) {
    p.history = p.history.slice(0, p.hi + 1);
    p.history.push(str);
    if (p.history.length > 40) p.history.shift();
    p.hi = p.history.length - 1;
  }
  updateUndoRedo();
}

/* Load a page into the canvas. Does not save the outgoing page. */
function applyPage(idx, cb) {
  if (!state.pages.length) return;
  state.page = clamp(idx, 0, state.pages.length - 1);
  const p = curPage();
  state.silent = true;
  state.w = p.w;
  state.h = p.h;
  canvas.clear();
  canvas.setDimensions({ width: p.w, height: p.h });
  canvas.loadFromJSON(p.art || { objects: [] }, () => {
    applyBg(p.bg);
    state.silent = false;
    const label = $('#sizeLabel');
    if (label) label.textContent = `${p.w} × ${p.h}`;
    document.title = `${$('#docName')?.value || 'Untitled design'} — Kanvas`;
    if (state.fit) fit(); else applyZoom(state.zoom);
    canvas.requestRenderAll();
    renderProps();
    if (state.tab === 'layers' || state.tab === 'pages') renderPanel(state.tab);
    else if (state.tab === 'templates') syncTemplatePageSize();
    updateUndoRedo();
    updatePageBar();
    if (cb) cb();
  });
}

function switchPage(idx) {
  if (!state.pages.length) return;
  idx = clamp(idx, 0, state.pages.length - 1);
  if (idx === state.page) return;
  saveCurrentPage();
  applyPage(idx);
}

function goPage(delta) {
  switchPage(state.page + delta);
}

function addPage(opts = {}) {
  if (!state.pages.length) { newBlank(); return; }
  saveCurrentPage();
  const cur = curPage();
  const w = opts.w || cur.w;
  const h = opts.h || cur.h;
  const p = {
    id: uid(),
    name: `Page ${state.pages.length + 1}`,
    w, h,
    bg: opts.bg ? { kind: 'color', value: opts.bg } : { kind: 'color', value: '#ffffff' },
    art: { version: fabric.version, objects: [] },
    transition: 'none',
    history: [], hi: -1
  };
  seedPageHistory(p);
  state.pages.splice(state.page + 1, 0, p);
  renumberAutoPages();
  applyPage(state.page + 1, () => {
    toast('Page added');
    autosave();
  });
}

function duplicatePage(idx = state.page) {
  const src = state.pages[idx];
  if (!src) return;
  saveCurrentPage();
  const copy = JSON.parse(JSON.stringify({ w: src.w, h: src.h, bg: src.bg, art: src.art }));
  const p = {
    id: uid(),
    name: `${src.name} copy`,
    w: copy.w,
    h: copy.h,
    bg: copy.bg,
    art: copy.art,
    transition: src.transition || 'none',
    history: [], hi: -1
  };
  seedPageHistory(p);
  state.pages.splice(idx + 1, 0, p);
  renumberAutoPages();
  applyPage(idx + 1, () => {
    toast('Page duplicated');
    autosave();
  });
}

function deletePage(idx = state.page) {
  if (state.pages.length <= 1) { toast('Keep at least one page'); return; }
  if (!state.pages[idx]) return;
  saveCurrentPage();
  state.pages.splice(idx, 1);
  renumberAutoPages();
  let target = state.page;
  if (idx < state.page) target = state.page - 1;
  else if (idx === state.page) target = Math.min(state.page, state.pages.length - 1);
  applyPage(target, () => {
    toast('Page deleted');
    autosave();
  });
}

function askDeletePage(idx = state.page) {
  const p = state.pages[idx];
  if (!p) return;
  if (state.pages.length <= 1) { toast('Keep at least one page'); return; }
  const card = openModal(`
    <h3>Delete page?</h3>
    <p class="modal-sub">“${esc(p.name)}” will be removed. This cannot be undone.</p>
    <div class="modal-actions">
      <button class="tb-btn ghost" data-close>Cancel</button>
      <button class="tb-btn primary" id="delPageGo" style="background:var(--danger)">Delete page</button>
    </div>
  `);
  card.querySelector('#delPageGo').addEventListener('click', () => {
    closeModal();
    deletePage(idx);
  });
}

/* A fresh document always starts with exactly one page. */
function resetPages(name = 'Page 1') {
  const p = {
    id: uid(),
    name,
    w: state.w,
    h: state.h,
    bg: bgDescriptor(),
    art: canvas.toJSON(KANVAS_PROPS),
    transition: 'none',
    history: [], hi: -1
  };
  state.pages = [p];
  state.page = 0;
  seedPageHistory(p);
  updateUndoRedo();
  updatePageBar();
  if (state.tab === 'pages') renderPanel('pages');
}

/* v2 document — every page plus the active index. */
function serializeDoc(opts = {}) {
  if (opts.save !== false) saveCurrentPage();
  return {
    app: 'kanvas', v: 2,
    name: $('#docName')?.value || '',
    current: state.page,
    pages: state.pages.map(p => ({
      id: p.id, name: p.name,
      w: p.w, h: p.h,
      bg: p.bg, art: p.art,
      transition: p.transition || 'none'
    }))
  };
}

/* Loads v2 (multi-page), v1 (single page) or raw Fabric JSON. */
function loadDoc(data, cb) {
  if (!data) return false;
  let pages = [];
  let current = 0;

  if (Array.isArray(data.pages) && data.pages.length) {
    pages = data.pages.map((p, i) => ({
      id: p.id || uid(),
      name: p.name || `Page ${i + 1}`,
      w: clamp(Math.round(p.w || 1080), 40, 6000),
      h: clamp(Math.round(p.h || 1080), 40, 6000),
      bg: p.bg || { kind: 'color', value: '#ffffff' },
      art: p.art || { objects: [] },
      transition: p.transition || 'none',
      history: [], hi: -1
    }));
    current = clamp(data.current || 0, 0, pages.length - 1);
  } else if (data.art || data.objects) {
    const art = data.art || data;
    const page = data.page || { w: state.w, h: state.h };
    pages = [{
      id: uid(),
      name: 'Page 1',
      w: clamp(Math.round(page.w || 1080), 40, 6000),
      h: clamp(Math.round(page.h || 1080), 40, 6000),
      bg: data.bg || { kind: 'color', value: '#ffffff' },
      art,
      transition: data.transition || 'none',
      history: [], hi: -1
    }];
  } else {
    return false;
  }

  if (data.name) {
    const dn = $('#docName');
    if (dn) dn.value = data.name;
    document.title = `${data.name} — Kanvas`;
  }

  state.pages = pages;
  state.page = current;
  renumberAutoPages();
  pages.forEach(seedPageHistory);

  applyPage(current, () => {
    renderProps();
    updatePageBar();
    if (state.tab === 'pages') renderPanel('pages');
    if (cb) cb();
  });
  return true;
}

function updatePageBar() {
  const total = state.pages.length || 1;
  const i = state.pages.length ? state.page : 0;
  const num = $('#pageNum');
  if (num) num.textContent = `${i + 1} / ${total}`;
  const name = $('#pageNumLabel');
  if (name) name.textContent = curPage()?.name || 'Page 1';
  const prev = $('#pagePrev');
  const next = $('#pageNext');
  if (prev) prev.disabled = i <= 0;
  if (next) next.disabled = i >= total - 1;
}

/* ------------------------------------------------------------------- zoom */
function applyZoom(z) {
  state.zoom = clamp(z, 0.05, 3);
  canvas.setZoom(state.zoom);
  // IMPORTANT: resize the backstore too (not cssOnly). Otherwise the browser
  // shrinks the already-scaled drawing again and objects render at zoom².
  canvas.setDimensions({
    width: Math.round(state.w * state.zoom),
    height: Math.round(state.h * state.zoom)
  });
  canvas.calcOffset();
  const label = $('#zoomLabel');
  if (label) label.textContent = Math.round(state.zoom * 100) + '%';
}

function fitZoomValue() {
  const stage = $('#stage');
  const cs = getComputedStyle(stage);
  const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
  const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
  const availW = Math.max(40, stage.clientWidth - padX - 8);
  const availH = Math.max(40, stage.clientHeight - padY - 8);
  return clamp(Math.min(availW / state.w, availH / state.h), 0.05, 1);
}

function fit() {
  state.fit = true;
  applyZoom(fitZoomValue());
}

function setPageSize(w, h, opts = {}) {
  state.w = Math.max(40, Math.round(w));
  state.h = Math.max(40, Math.round(h));
  canvas.setDimensions({ width: state.w, height: state.h });
  const label = $('#sizeLabel');
  if (label) label.textContent = `${state.w} × ${state.h}`;
  if (opts.refit === false) applyZoom(state.zoom);
  else fit();
  canvas.requestRenderAll();
}

/* ------------------------------------------------------------------ background */
function bgDescriptor() {
  const bg = canvas.backgroundColor;
  if (!bg) return { kind: 'none' };
  if (typeof bg === 'string') return { kind: 'color', value: bg };
  try { return { kind: 'grad', value: bg.toObject() }; } catch (e) { return { kind: 'none' }; }
}

function applyBg(desc) {
  if (!desc || desc.kind === 'none' || desc.kind === 'transparent') {
    canvas.backgroundColor = '';
  } else if (desc.kind === 'color') {
    canvas.backgroundColor = desc.value;
  } else if (desc.kind === 'grad') {
    canvas.backgroundColor = new fabric.Gradient(desc.value);
  }
}

function setBackground(value) {
  canvas.backgroundColor = value || '';
  canvas.requestRenderAll();
  commit();
  renderProps();
}

/* ----------------------------------------------------------------- history */
let commitTimer = null;

function snapshot() {
  if (state.silent) return;
  const p = curPage();
  if (!p) return;
  try {
    p.w = state.w;
    p.h = state.h;
    p.bg = bgDescriptor();
    p.art = canvas.toJSON(KANVAS_PROPS);
    const str = pageSnapshotString(p);
    if (p.history[p.hi] === str) return;
    p.history = p.history.slice(0, p.hi + 1);
    p.history.push(str);
    if (p.history.length > 40) p.history.shift();
    p.hi = p.history.length - 1;
    updateUndoRedo();
    autosave();
    if (state.tab === 'pages') refreshPagesSoon();
  } catch (e) { console.warn('snapshot failed', e); }
}

function commit(delay = 140) {
  clearTimeout(commitTimer);
  commitTimer = setTimeout(() => { commitTimer = null; snapshot(); }, delay);
}

function flush() {
  if (commitTimer) { clearTimeout(commitTimer); commitTimer = null; snapshot(); }
}

const autosave = debounce(() => {
  try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(serializeDoc({ save: false }))); } catch (e) { /* quota */ }
}, 900);

function updateUndoRedo() {
  const p = curPage();
  const u = $('#btnUndo'), r = $('#btnRedo');
  if (u) u.disabled = !p || p.hi <= 0;
  if (r) r.disabled = !p || p.hi >= p.history.length - 1;
}

function loadSnapshot(str, cb) {
  let data;
  try { data = JSON.parse(str); } catch (e) { return; }
  if (!data || !data.art) return;
  state.silent = true;
  const page = data.page || { w: state.w, h: state.h };
  state.w = page.w; state.h = page.h;
  canvas.clear();
  canvas.setDimensions({ width: state.w, height: state.h });
  canvas.loadFromJSON(data.art, () => {
    applyBg(data.bg);
    state.silent = false;
    const label = $('#sizeLabel');
    if (label) label.textContent = `${state.w} × ${state.h}`;
    if (data.name) {
      const dn = $('#docName');
      if (dn) dn.value = data.name;
      document.title = `${data.name} — Kanvas`;
    }
    if (state.fit) fit(); else applyZoom(state.zoom);
    canvas.requestRenderAll();
    capturePage();
    renderProps();
    if (state.tab === 'layers' || state.tab === 'pages') renderPanel(state.tab);
    if (state.tab === 'templates') syncTemplatePageSize();
    updateUndoRedo();
    updatePageBar();
    if (cb) cb();
  });
}

function undo() {
  flush();
  const p = curPage();
  if (p && p.hi > 0) { p.hi--; loadSnapshot(p.history[p.hi]); }
}

function redo() {
  flush();
  const p = curPage();
  if (p && p.hi < p.history.length - 1) { p.hi++; loadSnapshot(p.history[p.hi]); }
}

/* ------------------------------------------------------------------- select */
function selectOnly(target) {
  const list = Array.isArray(target) ? target.filter(Boolean) : [target].filter(Boolean);
  canvas.discardActiveObject();
  if (!list.length) { canvas.requestRenderAll(); return; }
  if (list.length === 1) canvas.setActiveObject(list[0]);
  else canvas.setActiveObject(new fabric.ActiveSelection(list, { canvas }));
  canvas.requestRenderAll();
}

function activeOne() {
  const objs = canvas.getActiveObjects();
  return objs.length === 1 ? objs[0] : null;
}

function refreshLayers() {
  if (state.tab === 'layers') renderPanel('layers');
}

/* ------------------------------------------------------------------ objects */
function placeCenter(obj, cx, cy) {
  obj.set({ originX: 'center', originY: 'center', left: cx, top: cy });
  return obj;
}

function pickFill() {
  return VIVID[state.colorIdx++ % VIVID.length];
}

function addText(kind) {
  const presets = {
    heading: { text: 'Add a heading', fontSize: 104, fontWeight: '800', lineHeight: 1.1 },
    subheading: { text: 'Add a subheading', fontSize: 62, fontWeight: '600', lineHeight: 1.2 },
    body: { text: 'Add body text. Double-click to edit this paragraph.', fontSize: 38, fontWeight: '400', lineHeight: 1.45 }
  };
  const p = presets[kind] || presets.body;
  const k = Math.min(state.w, state.h) / 1080;
  const t = new fabric.Textbox(p.text, {
    left: state.w / 2,
    top: state.h / 2,
    originX: 'center',
    originY: 'center',
    width: Math.min(state.w * 0.74, 820),
    textAlign: kind === 'body' ? 'left' : 'center',
    fontFamily: 'Arial',
    fontSize: Math.max(18, Math.round(p.fontSize * Math.max(k, 0.55))),
    fontWeight: p.fontWeight,
    lineHeight: p.lineHeight,
    fill: '#14172a'
  });
  t.name = kind === 'heading' ? 'Heading' : kind === 'subheading' ? 'Subheading' : 'Body text';
  canvas.add(t);
  selectOnly(t);
  canvas.requestRenderAll();
  try { t.enterEditing(); t.selectAll(); } catch (e) { /* noop */ }
  commit();
  renderProps();
  return t;
}

function addShape(id) {
  const S = Math.min(state.w, state.h);
  const fill = pickFill();
  const cx = state.w / 2, cy = state.h / 2;
  let o = null, name = 'Shape';

  switch (id) {
    case 'rect':
      o = new fabric.Rect({ width: S * 0.40, height: S * 0.26, fill }); name = 'Rectangle'; break;
    case 'round':
      o = new fabric.Rect({ width: S * 0.40, height: S * 0.26, fill, rx: S * 0.05, ry: S * 0.05 }); name = 'Rounded'; break;
    case 'circle':
      o = new fabric.Circle({ radius: S * 0.15, fill }); name = 'Circle'; break;
    case 'triangle':
      o = new fabric.Triangle({ width: S * 0.34, height: S * 0.30, fill }); name = 'Triangle'; break;
    case 'line':
      o = new fabric.Rect({ width: S * 0.44, height: Math.max(4, S * 0.008), fill }); name = 'Line'; break;
    case 'arrow':
      o = new fabric.Path('M0 12 L44 12 L44 0 L84 34 L44 68 L44 56 L0 56 Z', { fill });
      o.scaleToWidth(S * 0.36); name = 'Arrow'; break;
    case 'star':
      o = new fabric.Polygon(starPoints(5, 100, 42), { fill });
      o.scaleToWidth(S * 0.32); name = 'Star'; break;
    case 'heart':
      o = new fabric.Path('M50 92 C18 68 2 48 2 30 C2 12 16 2 30 2 C40 2 47 8 50 14 C53 8 60 2 70 2 C84 2 98 12 98 30 C98 48 82 68 50 92 Z', { fill });
      o.scaleToWidth(S * 0.30); name = 'Heart'; break;
    case 'bubble':
      o = new fabric.Path('M8 2 H92 A8 8 0 0 1 100 10 V62 A8 8 0 0 1 92 70 H40 L18 92 V70 H8 A8 8 0 0 1 0 62 V10 A8 8 0 0 1 8 2 Z', { fill });
      o.scaleToWidth(S * 0.36); name = 'Bubble'; break;
    case 'diamond':
      o = new fabric.Polygon([{ x: 50, y: 0 }, { x: 100, y: 50 }, { x: 50, y: 100 }, { x: 0, y: 50 }], { fill });
      o.scaleToWidth(S * 0.28); name = 'Diamond'; break;
    case 'ring':
      o = new fabric.Circle({ radius: S * 0.13, fill: 'transparent', stroke: fill, strokeWidth: S * 0.045 });
      name = 'Ring'; break;
    case 'half':
      o = new fabric.Path('M2 98 A48 48 0 0 1 98 98 Z', { fill });
      o.scaleToWidth(S * 0.30); name = 'Arch'; break;
    default:
      return null;
  }

  placeCenter(o, cx, cy);
  o.name = name;
  canvas.add(o);
  selectOnly(o);
  canvas.requestRenderAll();
  commit();
  renderProps();
  return o;
}

function addEmoji(ch) {
  const S = Math.min(state.w, state.h);
  const t = new fabric.IText(ch, {
    left: state.w / 2, top: state.h / 2,
    originX: 'center', originY: 'center',
    fontSize: Math.round(S * 0.16),
    fontFamily: 'Segoe UI Emoji',
    fill: '#14172a'
  });
  t.name = 'Sticker';
  canvas.add(t);
  selectOnly(t);
  canvas.requestRenderAll();
  commit();
  renderProps();
  toast('Sticker added');
}

function addImage(url, opts = {}) {
  const S = Math.min(state.w, state.h);
  fabric.Image.fromURL(url, img => {
    const maxW = state.w * 0.66, maxH = state.h * 0.66;
    const s = Math.min(maxW / img.width, maxH / img.height, 1);
    img.set({
      originX: 'center', originY: 'center',
      left: state.w / 2, top: state.h / 2,
      scaleX: s, scaleY: s
    });
    img.name = opts.name || 'Image';
    canvas.add(img);
    selectOnly(img);
    canvas.requestRenderAll();
    commit();
    renderProps();
    toast('Image added');
  }, { crossOrigin: 'anonymous' });
}

function addImageFromFile(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const reader = new FileReader();
  reader.onload = () => {
    const raw = String(reader.result);
    const img = new Image();
    img.onload = () => {
      const max = 1600;
      const k = Math.min(1, max / Math.max(img.width, img.height));
      let url = raw;
      if (k < 1 || file.size > 900 * 1024) {
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * k));
        c.height = Math.max(1, Math.round(img.height * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        url = file.type === 'image/png' ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.9);
      }
      state.uploads.unshift({ url, name: file.name });
      addImage(url, { name: file.name.replace(/\.[^.]+$/, '') });
      if (state.tab === 'uploads') renderPanel('uploads');
    };
    img.onerror = () => {
      state.uploads.unshift({ url: raw, name: file.name });
      addImage(raw, { name: file.name.replace(/\.[^.]+$/, '') });
    };
    img.src = raw;
  };
  reader.readAsDataURL(file);
}

function duplicateSelected() {
  const objs = canvas.getActiveObjects();
  if (!objs.length) return;
  canvas.discardActiveObject();
  const out = [];
  objs.forEach(o => {
    o.clone(c => {
      c.set({ left: o.left + state.w * 0.03, top: o.top + state.h * 0.03 });
      if (o.name) c.name = o.name;
      if (o.locked) { c.locked = false; c.selectable = true; c.evented = true; }
      canvas.add(c);
      out.push(c);
      if (out.length === objs.length) { selectOnly(out); canvas.requestRenderAll(); }
      commit();
      renderProps();
    }, KANVAS_PROPS);
  });
}

function removeSelected() {
  const objs = canvas.getActiveObjects();
  if (!objs.length) return;
  canvas.discardActiveObject();
  objs.forEach(o => canvas.remove(o));
  canvas.requestRenderAll();
  commit();
  renderProps();
  refreshLayers();
}

function toggleLock() {
  const o = activeOne();
  if (!o) return;
  o.locked = !o.locked;
  o.selectable = !o.locked;
  o.evented = !o.locked;
  o.lockMovementX = o.lockMovementY = !!o.locked;
  o.lockScalingX = o.lockScalingY = !!o.locked;
  o.lockRotation = !!o.locked;
  if (o.locked) canvas.discardActiveObject();
  canvas.requestRenderAll();
  commit();
  renderProps();
  refreshLayers();
  toast(o.locked ? 'Layer locked' : 'Layer unlocked');
}

function orderSelected(dir) {
  canvas.getActiveObjects().forEach(o => {
    if (dir === 'front') canvas.bringToFront(o);
    else if (dir === 'back') canvas.sendToBack(o);
    else if (dir === 'up') canvas.bringForward(o);
    else canvas.sendBackwards(o);
  });
  canvas.requestRenderAll();
  commit();
  refreshLayers();
}

function alignSelected(kind) {
  const objs = canvas.getActiveObjects();
  if (!objs.length) return;
  objs.forEach(o => {
    const b = o.getBoundingRect(true);
    let dx = 0, dy = 0;
    if (kind === 'left') dx = -b.left;
    else if (kind === 'hcenter') dx = (state.w - b.width) / 2 - b.left;
    else if (kind === 'right') dx = state.w - b.width - b.left;
    else if (kind === 'top') dy = -b.top;
    else if (kind === 'vcenter') dy = (state.h - b.height) / 2 - b.top;
    else if (kind === 'bottom') dy = state.h - b.height - b.top;
    o.set({ left: o.left + dx, top: o.top + dy });
    o.setCoords();
  });
  canvas.requestRenderAll();
  commit();
  renderProps();
}

/* ----------------------------------------------------------------- snapping */
const guideEls = { x: null, y: null };

function drawGuide(axis, coord) {
  const el = axis === 'x' ? $('#guideV') : $('#guideH');
  if (!el) return;
  el.classList.add('on');
  if (axis === 'x') el.style.left = Math.round(coord * state.zoom) + 'px';
  else el.style.top = Math.round(coord * state.zoom) + 'px';
}

function clearGuides() {
  ['#guideV', '#guideH'].forEach(sel => { const el = $(sel); if (el) el.classList.remove('on'); });
}

canvas.on('object:moving', e => {
  const o = e.target;
  if (!o) return;
  const th = 9 / state.zoom;
  const c = o.getCenterPoint();
  const xs = [state.w / 2];
  const ys = [state.h / 2];
  canvas.getObjects().forEach(other => {
    if (other === o || other.type === 'activeSelection') return;
    const oc = other.getCenterPoint();
    xs.push(oc.x); ys.push(oc.y);
  });

  let sx = null, sy = null;
  xs.forEach(t => { if (sx === null && Math.abs(c.x - t) < th) sx = t; });
  ys.forEach(t => { if (sy === null && Math.abs(c.y - t) < th) sy = t; });

  if (sx !== null) { o.left += sx - c.x; drawGuide('x', sx); } else { $('#guideV')?.classList.remove('on'); }
  if (sy !== null) { o.top += sy - c.y; drawGuide('y', sy); } else { $('#guideH')?.classList.remove('on'); }
});

canvas.on('mouse:up', clearGuides);

/* ------------------------------------------------------------------- events */
canvas.on('object:modified', () => { clearGuides(); commit(); renderProps(); refreshLayers(); });
canvas.on('object:added', () => { if (!state.silent) { commit(); } });
canvas.on('object:removed', () => { if (!state.silent) { commit(); } });
canvas.on('text:changed', () => commit(400));
canvas.on('editing:exited', () => commit());

canvas.on('selection:created', () => { renderProps(); highlightLayers(); });
canvas.on('selection:updated', () => { renderProps(); highlightLayers(); });
canvas.on('selection:cleared', () => { renderProps(); highlightLayers(); });

/* ------------------------------------------------------------- page / tpl */
function applyTemplate(t) {
  state.silent = true;
  canvas.clear();
  state.w = t.w; state.h = t.h;
  canvas.setDimensions({ width: t.w, height: t.h });
  canvas.backgroundColor = t.bg(t.w, t.h);
  t.make(t.w, t.h).forEach(o => canvas.add(o));
  state.silent = false;
  const dn = $('#docName');
  if (dn) dn.value = t.name;
  state.fit = true;
  const label = $('#sizeLabel');
  if (label) label.textContent = `${t.w} × ${t.h}`;
  fit();
  canvas.requestRenderAll();
  resetPages(t.name);
  renderProps();
  // Keep the templates panel (and its scroll position) intact — only refresh
  // panels whose contents actually changed.
  if (state.tab === 'templates') {
    syncTemplatePageSize();
  } else if (state.tab === 'layers') {
    renderPanel('layers');
  }
  toast(`“${t.name}” template applied`);
}

function newBlank(w = 1080, h = 1080, bg = '#ffffff') {
  state.silent = true;
  canvas.clear();
  state.w = w; state.h = h;
  canvas.setDimensions({ width: w, height: h });
  canvas.backgroundColor = bg;
  state.silent = false;
  state.fit = true;
  const label = $('#sizeLabel');
  if (label) label.textContent = `${w} × ${h}`;
  const dn = $('#docName');
  if (dn) dn.value = 'Untitled design';
  document.title = 'Untitled design — Kanvas';
  fit();
  canvas.requestRenderAll();
  resetPages('Page 1');
  renderProps();
  if (state.tab === 'templates') syncTemplatePageSize();
}

/* ----------------------------------------------------------------- export */
function exportDataURL(opts = {}) {
  const format = opts.format || 'png';
  const multiplier = opts.multiplier || 2;
  const transparent = !!opts.transparent && format === 'png';
  const prevBg = canvas.backgroundColor;
  const prevZoom = state.zoom;

  // very large pages × 3 would allocate a 9000px canvas and can crash the tab
  const MAX_SIDE = 6000;
  const m = Math.max(1, Math.min(multiplier, MAX_SIDE / Math.max(state.w, state.h)));

  canvas.discardActiveObject();
  if (transparent) canvas.backgroundColor = '';
  if (format === 'jpeg' && !canvas.backgroundColor) canvas.backgroundColor = '#ffffff';

  canvas.setZoom(1);
  canvas.setDimensions({ width: state.w, height: state.h });
  canvas.renderAll();
  const url = canvas.toDataURL({ format, quality: 0.94, multiplier: m });

  canvas.backgroundColor = prevBg;
  applyZoom(prevZoom);
  canvas.requestRenderAll();
  return url;
}

function downloadLink(href, filename) {
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function downloadImage(opts = {}) {
  const format = opts.format || 'png';
  const url = exportDataURL({ format, multiplier: opts.multiplier || 2, transparent: opts.transparent });
  const name = slug($('#docName')?.value || 'design');
  downloadLink(url, `${name}.${format === 'jpeg' ? 'jpg' : 'png'}`);
  toast('Download started');
}

function downloadProject() {
  flush();
  const name = slug($('#docName')?.value || 'design');
  const blob = new Blob([JSON.stringify(serializeDoc(), null, 0)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  downloadLink(url, `${name}.kanvas.json`);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast(state.pages.length > 1 ? `Project saved · ${state.pages.length} pages` : 'Project saved');
}

function openProject(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result));
      const ok = loadDoc(data, () => {
        renderPanel(state.tab);
        toast(state.pages.length > 1 ? `Project opened · ${state.pages.length} pages` : 'Project opened');
      });
      if (!ok) toast('Could not open this file');
    } catch (e) {
      toast('Could not open this file');
    }
  };
  reader.readAsText(file);
}

/* ----------------------------------------------------------------- present */
function presentRender() {
  const img = $('#presentImg');
  if (!img) return;
  img.src = exportDataURL({ format: 'png', multiplier: 1 });
  const ind = $('#presentPage');
  if (ind) ind.textContent = `${state.page + 1} / ${state.pages.length || 1}`;
  const prev = $('#presentPrev'), next = $('#presentNext');
  if (prev) prev.disabled = state.page <= 0;
  if (next) next.disabled = state.page >= state.pages.length - 1;
}

function presentGo(delta) {
  if (!state.pages.length) return;
  const next = clamp(state.page + delta, 0, state.pages.length - 1);
  if (next === state.page) return;
  saveCurrentPage();
  applyPage(next, presentRender);
}

function present() {
  presentRender();
  const overlay = $('#present');
  overlay.classList.add('open');
  const req = overlay.requestFullscreen || overlay.webkitRequestFullscreen;
  if (req) { try { req.call(overlay); } catch (e) { /* ignore */ } }
}

/* ------------------------------------------------------------------- toast */
let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
}
