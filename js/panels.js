/* ============================================================================
   Kanvas — navigation + left panel content
   ========================================================================== */
'use strict';

const TABS = [
  { id: 'templates', label: 'Templates' },
  { id: 'pages', label: 'Pages' },
  { id: 'elements', label: 'Elements' },
  { id: 'text', label: 'Text' },
  { id: 'uploads', label: 'Uploads' },
  { id: 'bg', label: 'Background' },
  { id: 'anim', label: 'Animate' },
  { id: 'history', label: 'History' },
  { id: 'layers', label: 'Layers' }
];

/* --------------------------------------------------------------- nav build */
function buildRail() {
  const rail = $('#rail');
  rail.innerHTML = TABS.map(t =>
    `<button class="rail-item" data-tab="${t.id}" title="${t.label}">${icon(t.id)}<span>${t.label}</span></button>`
  ).join('');
  rail.addEventListener('click', e => {
    const b = e.target.closest('[data-tab]');
    if (b) openTab(b.dataset.tab);
  });

  const nav = $('#mobileNav');
  const mTabs = ['templates', 'elements', 'text', 'layers'];
  nav.innerHTML = mTabs.map(id => {
    const t = TABS.find(x => x.id === id);
    return `<button class="mnav-item" data-tab="${id}">${icon(id)}<span>${t.label}</span></button>`;
  }).join('') +
    `<button class="mnav-item" data-act="design">${icon('design')}<span>Design</span></button>` +
    `<button class="mnav-item accent" data-act="download" title="Download"><span class="mnav-badge">${icon('download')}</span></button>`;

  nav.addEventListener('click', e => {
    const b = e.target.closest('.mnav-item');
    if (!b) return;
    if (b.dataset.tab) { openTab(b.dataset.tab); return; }
    if (b.dataset.act === 'design') { openDesign(); return; }
    if (b.dataset.act === 'download') { openExportModal(); return; }
  });
}

function updateTabUI() {
  $$('#rail [data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === state.tab));
  $$('#mobileNav [data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === state.tab));
  $$('#mobileNav [data-act="design"]').forEach(b => b.classList.remove('active'));
}

function openTab(tab) {
  state.tab = tab;
  renderPanel(tab);
  updateTabUI();
  if (window.innerWidth <= 900) {
    $('#props').classList.remove('open');
    $('#panel').classList.add('open');
    $('#backdrop').classList.add('open');
  }
}

function openDesign() {
  $('#panel').classList.remove('open');
  $('#props').classList.add('open');
  $('#backdrop').classList.add('open');
  updateTabUI();
  $$('#mobileNav [data-act="design"]').forEach(b => b.classList.add('active'));
  renderProps();
}

function closeSheets() {
  $('#panel').classList.remove('open');
  $('#props').classList.remove('open');
  $('#backdrop').classList.remove('open');
}

/* ------------------------------------------------------------ panel router */
function renderPanel(tab) {
  state.tab = tab;
  const body = $('#panelBody');
  const title = $('#panelTitle');
  if (!body) return;
  const meta = TABS.find(t => t.id === tab);
  title.textContent = meta ? meta.label : 'Design';

  if (tab === 'templates') renderTemplatesPanel(body);
  else if (tab === 'pages') renderPagesPanel(body);
  else if (tab === 'elements') renderElementsPanel(body);
  else if (tab === 'text') renderTextPanel(body);
  else if (tab === 'uploads') renderUploadsPanel(body);
  else if (tab === 'bg') renderBgPanel(body);
  else if (tab === 'anim') renderAnimPanel(body);
  else if (tab === 'history') renderHistoryPanel(body);
  else if (tab === 'layers') renderLayersPanel(body);
  else if (tab === 'ai' && typeof renderAiPanel === 'function') renderAiPanel(body);
}

/* --------------------------------------------------------------- templates */
let _thumbIO = null;

/* Keep the templates panel's size select in sync without re-rendering it, so
   applying a template never jumps the panel scroll back to the top. */
function syncTemplatePageSize() {
  const sel = $('#tplPageSize');
  if (!sel) return;
  const p = presetMatch(state.w, state.h);
  sel.value = p ? p.id : 'custom';
  const customOpt = sel.querySelector('option[value="custom"]');
  if (customOpt) customOpt.textContent = `Custom · ${ratioLabel(state.w, state.h)} — ${state.w}×${state.h}`;
}

function observeThumbs(body) {
  const imgs = Array.from(body.querySelectorAll('img[data-thumb]'));
  const load = img => {
    const t = TEMPLATES.find(x => x.id === img.dataset.thumb);
    if (!t) { img.remove(); return; }
    const url = templateThumb(t);
    if (url) { img.src = url; img.classList.add('loaded'); }
    else img.remove();
  };
  if ('IntersectionObserver' in window) {
    if (_thumbIO) _thumbIO.disconnect();
    _thumbIO = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { _thumbIO.unobserve(en.target); load(en.target); }
      });
    }, { root: $('#panelBody'), rootMargin: '400px 0px' });
    imgs.forEach(img => _thumbIO.observe(img));
  } else {
    imgs.forEach((img, i) => setTimeout(() => load(img), 40 + i * 40));
  }
}

function renderTemplatesPanel(body) {
  const cat = state.tplCat || 'All';
  const list = templatesIn(cat);
  const currentId = (presetMatch(state.w, state.h) || {}).id || '';

  body.innerHTML = `
    <div class="panel-label">Templates <span class="tpl-count">${TEMPLATES.length}</span></div>
    <div class="tpl-chips" id="tplChips">
      ${TEMPLATE_CATS.map(c => `<button class="tpl-chip ${c === cat ? 'on' : ''}" data-cat="${c}">${c}</button>`).join('')}
    </div>
    <div class="tpl-grid" id="tplGrid">
      ${cat === 'All' ? `
      <button class="tpl-card" data-blank="1">
        <div class="tpl-thumb blank" style="aspect-ratio:1">＋</div>
        <span class="tpl-name">Blank page</span>
        <span class="tpl-meta">Start from scratch</span>
      </button>` : ''}
      ${list.map(t => `
        <button class="tpl-card" data-template="${t.id}">
          <div class="tpl-thumb" style="aspect-ratio:${tplAspect(t).toFixed(3)}">
            <img data-thumb="${t.id}" alt="${esc(t.name)}" loading="lazy" />
          </div>
          <span class="tpl-name">${esc(t.name)}</span>
          <span class="tpl-meta" title="${t.w} × ${t.h}">${esc(t.cat)} · ${ratioLabel(t.w, t.h)}</span>
        </button>`).join('')}
    </div>
    <div class="panel-label" style="margin-top:20px">Page size</div>
    <label class="field" style="height:38px"><span>SIZE</span>
      <select id="tplPageSize">
        ${presetOptions(currentId)}
        <option value="custom" ${currentId ? '' : 'selected'}>Custom · ${ratioLabel(state.w, state.h)} — ${state.w}×${state.h}</option>
      </select>
    </label>
    <p class="empty-note" style="margin-top:10px">Tip: you can resize any design later without losing your work.</p>
  `;

  body.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => {
    if (state.tplCat === b.dataset.cat) return;
    state.tplCat = b.dataset.cat;
    renderTemplatesPanel(body);
    body.scrollTop = 0;
  }));

  body.querySelectorAll('.tpl-card').forEach(card => {
    card.addEventListener('click', () => {
      if (card.dataset.blank) {
        newBlank(1080, 1080, '#ffffff');
      } else {
        const t = TEMPLATES.find(x => x.id === card.dataset.template);
        if (t) applyTemplate(t);
      }
      closeSheets();
    });
  });

  const sel = body.querySelector('#tplPageSize');
  sel.addEventListener('change', () => {
    if (sel.value === 'custom') { openSizeModal(); return; }
    const p = presetById(sel.value);
    if (!p) return;
    setPageSize(p.w, p.h);
    fit();
    snapshot();
    toast('Page resized');
  });

  observeThumbs(body);
}

/* ------------------------------------------------------------------- pages */
let _pageThumbToken = 0;

function pageThumb(p, cb, maxSide = 240) {
  let sc = null;
  try {
    const s = Math.min(1, maxSide / Math.max(p.w, p.h));
    sc = new fabric.StaticCanvas(null, {
      width: Math.max(1, Math.round(p.w * s)),
      height: Math.max(1, Math.round(p.h * s)),
      enableRetinaScaling: false
    });
    sc.setZoom(s);
    sc.loadFromJSON(p.art || { objects: [] }, () => {
      try {
        const bg = p.bg;
        if (bg && bg.kind === 'color') sc.backgroundColor = bg.value;
        else if (bg && bg.kind === 'grad') sc.backgroundColor = new fabric.Gradient(bg.value);
        else sc.backgroundColor = '';
        sc.renderAll();
        const url = sc.toDataURL({ format: 'png', multiplier: 1 });
        sc.dispose();
        cb(url);
      } catch (e) {
        if (sc) sc.dispose();
        cb('');
      }
    });
  } catch (e) {
    if (sc) sc.dispose();
    cb('');
  }
}

function queuePageThumbs(body) {
  const token = ++_pageThumbToken;
  const imgs = Array.from(body.querySelectorAll('img[data-pthumb]'));
  let i = 0;
  const step = () => {
    if (token !== _pageThumbToken || i >= imgs.length) return;
    const img = imgs[i++];
    const p = state.pages[Number(img.dataset.pthumb)];
    if (!p) { step(); return; }
    pageThumb(p, url => {
      if (token !== _pageThumbToken) return;
      if (url && img.isConnected) { img.src = url; img.classList.add('loaded'); }
      step();
    });
  };
  setTimeout(step, 30);
}

/* Keep the open Pages panel in sync while the user edits. */
const refreshPagesSoon = debounce(() => {
  if (state.tab !== 'pages') return;
  const body = $('#panelBody');
  if (body) renderPagesPanel(body);
}, 700);

function renderPagesPanel(body) {
  if (!state.silent) capturePage();
  const n = state.pages.length;
  body.innerHTML = `
    <div class="pages-top">
      <span class="panel-label" style="margin:0">${n} page${n === 1 ? '' : 's'}</span>
      <div class="pages-actions">
        <button class="mini-btn" id="pgDup" title="Duplicate current page">Duplicate</button>
        <button class="mini-btn on" id="pgAdd" title="Add a blank page">+ Add page</button>
      </div>
    </div>
    <div class="pages-grid">
      ${state.pages.map((p, i) => `
        <div class="page-card ${i === state.page ? 'on' : ''}" data-page="${i}" title="${esc(p.name)}">
          <div class="page-thumb" style="aspect-ratio:${Math.min(1.8, Math.max(0.62, p.w / p.h)).toFixed(3)}">
            <img data-pthumb="${i}" alt="${esc(p.name)}" />
            <span class="page-num">${i + 1}</span>
            <button class="page-del" data-pdel="${i}" title="Delete page" ${n <= 1 ? 'disabled' : ''}>×</button>
          </div>
          <div class="page-info">
            <span class="page-name">${esc(p.name)}</span>
            <span class="page-size">${ratioLabel(p.w, p.h)} · ${p.w}×${p.h}</span>
          </div>
        </div>
      `).join('')}
    </div>
    <p class="empty-note" style="margin-top:14px">New pages use the current size (${state.w} × ${state.h}). Click a page to switch, or use the arrows under the canvas.</p>
  `;

  body.querySelectorAll('.page-card').forEach(card => {
    card.addEventListener('click', e => {
      if (e.target.closest('[data-pdel]')) return;
      const i = Number(card.dataset.page);
      if (i !== state.page) switchPage(i);
    });
  });

  body.querySelectorAll('[data-pdel]').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    askDeletePage(Number(b.dataset.pdel));
  }));

  body.querySelector('#pgAdd')?.addEventListener('click', () => addPage());
  body.querySelector('#pgDup')?.addEventListener('click', () => duplicatePage());

  queuePageThumbs(body);
}

/* ---------------------------------------------------------------- elements */
function renderElementsPanel(body) {
  body.innerHTML = `
    <div class="panel-section">
      <div class="panel-label">Shapes</div>
      <div class="shape-grid">
        ${SHAPES.map(s => `<button class="shape-tile" data-shape="${s.id}" title="${s.label}">
          <svg viewBox="0 0 24 24" aria-hidden="true">${s.svg}</svg>
        </button>`).join('')}
      </div>
    </div>
    <div class="panel-section">
      <div class="panel-label">Stickers &amp; icons</div>
      <div class="emoji-grid">
        ${EMOJIS.map(e => `<button class="emoji-tile" data-emoji="${e}" title="Add sticker">${e}</button>`).join('')}
      </div>
    </div>
    <div class="panel-section">
      <div class="panel-label">Upload</div>
      <button class="upload-drop" data-upload>
        ${icon('uploads')}
        <b>Upload an image</b>
        <span>PNG, JPG or SVG</span>
      </button>
    </div>
  `;

  body.querySelectorAll('[data-shape]').forEach(b => b.addEventListener('click', () => addShape(b.dataset.shape)));
  body.querySelectorAll('[data-emoji]').forEach(b => b.addEventListener('click', () => addEmoji(b.dataset.emoji)));
  body.querySelectorAll('[data-upload]').forEach(b => b.addEventListener('click', () => $('#fileInput').click()));
}

/* -------------------------------------------------------------------- text */
function renderTextPanel(body) {
  body.innerHTML = `
    <div class="panel-section">
      <div class="panel-label">Add text</div>
      ${TEXT_STYLES.map(t => `
        <button class="text-style" data-text="${t.kind}">
          <span style="${t.css}font-family:Arial;">${t.sample}</span>
          <small>${t.name}</small>
        </button>`).join('')}
    </div>
    <div class="panel-section">
      <div class="panel-label">Fonts</div>
      <div class="text-style" style="pointer-events:none;padding:0">
        <div style="display:grid;gap:6px;padding:12px">
          <div style="font-family:Georgia;font-size:22px">Georgia</div>
          <div style="font-family:Impact;font-size:22px">Impact</div>
          <div style="font-family:'Trebuchet MS';font-size:22px">Trebuchet</div>
          <div style="font-family:'Courier New';font-size:22px">Courier</div>
        </div>
      </div>
      <p class="empty-note">Select any text on the canvas to change its font, size and color from the Design panel.</p>
    </div>
  `;
  body.querySelectorAll('[data-text]').forEach(b => b.addEventListener('click', () => addText(b.dataset.text)));
}

/* ----------------------------------------------------------------- uploads */
function renderUploadsPanel(body) {
  body.innerHTML = `
    <div class="panel-section">
      <div class="panel-label">Your uploads</div>
      <button class="upload-drop" data-upload>
        ${icon('uploads')}
        <b>Upload an image</b>
        <span>or drop a file on the canvas</span>
      </button>
      ${state.uploads.length ? `
        <div class="upload-grid">
          ${state.uploads.map((u, i) => `<button class="upload-item" data-upload-idx="${i}" title="${esc(u.name)}">
            <img src="${u.url}" alt="${esc(u.name)}" />
          </button>`).join('')}
        </div>` : '<p class="empty-note">No uploads yet. Images you add appear here for reuse.</p>'}
    </div>
  `;
  body.querySelectorAll('[data-upload]').forEach(b => b.addEventListener('click', () => $('#fileInput').click()));
  body.querySelectorAll('[data-upload-idx]').forEach(b => b.addEventListener('click', () => {
    const u = state.uploads[Number(b.dataset.uploadIdx)];
    if (u) addImage(u.url, { name: u.name });
  }));
}

/* -------------------------------------------------------------- background */
function renderBgPanel(body) {
  const current = typeof canvas.backgroundColor === 'string' ? canvas.backgroundColor.toLowerCase() : '';
  body.innerHTML = `
    <div class="panel-section">
      <div class="panel-label">Colour</div>
      <div class="swatches">
        ${PALETTE.map(c => `<button class="swatch ${current === c.toLowerCase() ? 'on' : ''}" data-bg="${c}" style="background:${c}" title="${c}"></button>`).join('')}
      </div>
      <div class="color-row" style="margin-top:12px">
        <label class="color-chip" style="background:${current || '#ffffff'}">
          <input type="color" id="bgCustom" value="${current || '#ffffff'}" />
        </label>
        <input class="color-hex" id="bgHex" value="${(current || '#ffffff').toUpperCase()}" maxlength="9" />
      </div>
    </div>
    <div class="panel-section">
      <div class="panel-label">Gradients</div>
      <div class="grad-grid">
        ${GRADIENTS.map((g, i) => `<button class="grad-chip" data-grad="${i}" title="${g[0]} → ${g[1]}"
          style="background:linear-gradient(135deg, ${g[0]}, ${g[1]})"></button>`).join('')}
      </div>
      <button class="mini-btn wide" data-bg-none style="margin-top:10px">Transparent background</button>
    </div>
  `;

  body.querySelectorAll('[data-bg]').forEach(b => b.addEventListener('click', () => {
    setBackground(b.dataset.bg);
  }));
  body.querySelectorAll('[data-grad]').forEach(b => b.addEventListener('click', () => {
    const g = GRADIENTS[Number(b.dataset.grad)];
    setBackground(linearGradient(state.w, state.h, [[g[0], 0], [g[1], 1]]));
  }));
  body.querySelector('[data-bg-none]').addEventListener('click', () => setBackground(''));

  const custom = body.querySelector('#bgCustom');
  const hex = body.querySelector('#bgHex');
  custom.addEventListener('input', () => { hex.value = custom.value.toUpperCase(); setBackground(custom.value); });
  hex.addEventListener('change', () => {
    const v = hex.value.trim();
    if (/^#[0-9a-f]{6}$/i.test(v)) setBackground(v);
    else { hex.value = (current || '#ffffff').toUpperCase(); }
  });
}

/* ------------------------------------------------------------------ layers */
function layerName(o) {
  if (o.name) return o.name;
  if (o.type === 'i-text' || o.type === 'textbox' || o.type === 'text') return 'Text';
  if (o.type === 'image') return 'Image';
  return 'Shape';
}

function layerIcon(o) {
  if (o.type === 'image') {
    const src = o.getSrc ? o.getSrc() : '';
    return src ? `<img src="${src}" alt="" />` : '▣';
  }
  if (o.type === 'i-text' || o.type === 'textbox' || o.type === 'text') return 'T';
  return '◆';
}

function renderLayersPanel(body) {
  const objs = canvas.getObjects().slice().reverse();
  const active = canvas.getActiveObjects();
  body.innerHTML = `
    <div class="panel-label">Layers <span style="font-weight:600;text-transform:none;letter-spacing:0">${objs.length} item${objs.length === 1 ? '' : 's'}</span></div>
    <div id="layerList">
      ${objs.length ? objs.map(o => {
        const idx = canvas.getObjects().indexOf(o);
        return `<div class="layer ${active.includes(o) ? 'on' : ''}" data-idx="${idx}">
          <span class="layer-ic">${layerIcon(o)}</span>
          <span class="layer-name">${esc(layerName(o))}</span>
          <span class="layer-actions">
            <button class="layer-btn" data-eye title="${o.visible === false ? 'Show' : 'Hide'}">${icon(o.visible === false ? 'eyeOff' : 'eye')}</button>
            <button class="layer-btn" data-lock title="${o.locked ? 'Unlock' : 'Lock'}">${icon(o.locked ? 'lock' : 'unlock')}</button>
            <button class="layer-btn" data-up title="Bring forward">${icon('up')}</button>
            <button class="layer-btn" data-down title="Send backward">${icon('down')}</button>
          </span>
        </div>`;
      }).join('') : '<p class="empty-note">Nothing here yet. Add text, shapes or images to see layers.</p>'}
    </div>
  `;

  const list = body.querySelector('#layerList');
  list.addEventListener('click', e => {
    const row = e.target.closest('.layer');
    if (!row) return;
    const o = canvas.getObjects()[Number(row.dataset.idx)];
    if (!o) return;

    const btn = e.target.closest('.layer-btn');
    if (btn) {
      if (btn.dataset.eye !== undefined) {
        o.visible = o.visible === false;
        if (!o.visible && canvas.getActiveObjects().includes(o)) canvas.discardActiveObject();
      } else if (btn.dataset.lock !== undefined) {
        o.locked = !o.locked;
        o.selectable = !o.locked;
        o.evented = !o.locked;
        o.lockMovementX = o.lockMovementY = !!o.locked;
        o.lockScalingX = o.lockScalingY = !!o.locked;
        o.lockRotation = !!o.locked;
        if (o.locked && canvas.getActiveObjects().includes(o)) canvas.discardActiveObject();
      } else if (btn.dataset.up !== undefined) {
        canvas.bringForward(o);
      } else if (btn.dataset.down !== undefined) {
        canvas.sendBackwards(o);
      }
      canvas.requestRenderAll();
      commit();
      renderLayersPanel(body);
      renderProps();
      return;
    }

    if (o.locked) { toast('Layer is locked'); return; }
    selectOnly(o);
    renderProps();
    highlightLayers();
  });
}

function highlightLayers() {
  const list = $('#layerList');
  if (!list) return;
  const active = canvas.getActiveObjects();
  $$('.layer', list).forEach(row => {
    const o = canvas.getObjects()[Number(row.dataset.idx)];
    row.classList.toggle('on', active.includes(o));
  });
}
