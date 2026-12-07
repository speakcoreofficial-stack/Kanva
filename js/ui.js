/* ============================================================================
   Kanvas — toolbar, dialogs, keyboard, start-up
   ========================================================================== */
'use strict';

/* ------------------------------------------------------------------ modals */
function openModal(html) {
  const card = $('#modalCard');
  card.innerHTML = html;
  const modal = $('#modal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  return card;
}

function closeModal() {
  const modal = $('#modal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

/* ------------------------------------------------------------- export modal */
const EXPORT_FORMATS = [
  { id: 'png', label: 'PNG', sub: 'Image', icon: 'image' },
  { id: 'jpeg', label: 'JPG', sub: 'Image', icon: 'image' },
  { id: 'pdf', label: 'PDF', sub: 'Document', icon: 'pdf' },
  { id: 'pptx', label: 'PPTX', sub: 'Slides', icon: 'ppt' },
  { id: 'video', label: 'Video', sub: 'WebM', icon: 'video' }
];

function openExportModal(initialFormat) {
  const doc = $('#docName')?.value || 'Untitled design';
  const pageCount = state.pages.length || 1;
  let format = EXPORT_FORMATS.some(f => f.id === initialFormat) ? initialFormat : 'png';
  let scale = 2;
  let high = false;
  let scope = pageCount > 1 ? 'all' : 'current';
  let transparent = false;
  let res = 1280;
  let hold = 3;
  let animate = true;

  const card = openModal(`
    <h3>Download design</h3>
    <p class="modal-sub">${pageCount} page${pageCount === 1 ? '' : 's'} · ${state.w} × ${state.h} px</p>

    <div class="panel-label">Format</div>
    <div class="fx-format-grid" id="expFormat">
      ${EXPORT_FORMATS.map(f => `<button data-f="${f.id}" class="${f.id === format ? 'on' : ''}">${icon(f.icon)}<b>${f.label}</b><small>${f.sub}</small></button>`).join('')}
    </div>

    <div id="expOpts"></div>

    <div class="panel-label" style="margin-top:16px">File name</div>
    <input class="color-hex" id="expName" style="text-transform:none;width:100%" value="${esc(doc)}" />

    <div class="modal-actions">
      <button class="tb-btn ghost" data-close>Cancel</button>
      <button class="tb-btn primary" id="expGo">${icon('download')} <span id="expGoLabel">Download</span></button>
    </div>
  `);

  const optsHost = card.querySelector('#expOpts');
  const goLabel = card.querySelector('#expGoLabel');

  const seg = (id, items, active, attr) => `
    <div class="seg" id="${id}">
      ${items.map(it => `<button ${attr}="${it.v}" class="${String(it.v) === String(active) ? 'on' : ''}">${it.label}</button>`).join('')}
    </div>`;

  function optionsHTML() {
    if (format === 'png' || format === 'jpeg') {
      return `
        <div class="panel-label" style="margin-top:16px">Size</div>
        ${seg('expScale', [{ v: 1, label: '1×' }, { v: 2, label: '2×' }, { v: 3, label: '3×' }], scale, 'data-s')}
        <p class="modal-sub" id="expDims" style="margin:10px 0 0"></p>
        ${format === 'png' ? `<label class="fx-check"><input type="checkbox" id="expTransparent" ${transparent ? 'checked' : ''}> Transparent background</label>` : ''}
        <p class="fx-hint">Exports the current page (${state.page + 1} of ${pageCount}).</p>`;
    }
    if (format === 'pdf' || format === 'pptx') {
      return `
        <div class="panel-label" style="margin-top:16px">Quality</div>
        ${seg('expQuality', [{ v: 'std', label: 'Standard' }, { v: 'high', label: 'High' }], high ? 'high' : 'std', 'data-q')}
        ${pageCount > 1 ? `<div class="panel-label" style="margin-top:16px">Pages</div>
        ${seg('expScope', [{ v: 'all', label: 'All pages' }, { v: 'current', label: 'Current page' }], scope, 'data-scope')}` : ''}
        <p class="fx-hint">One image per ${format === 'pdf' ? 'PDF page' : 'slide'} · ${scope === 'current' ? 'current page only' : `${pageCount} pages`}.</p>`;
    }
    return `
      <div class="panel-label" style="margin-top:16px">Resolution</div>
      ${seg('expRes', [{ v: 1280, label: '720p' }, { v: 1920, label: '1080p' }], res, 'data-res')}
      <div class="panel-label" style="margin-top:14px">Time per page</div>
      ${seg('expHold', [{ v: 1, label: '1s' }, { v: 2, label: '2s' }, { v: 3, label: '3s' }, { v: 5, label: '5s' }], hold, 'data-hold')}
      ${pageCount > 1 ? `<div class="panel-label" style="margin-top:14px">Pages</div>
      ${seg('expScope', [{ v: 'all', label: 'All pages' }, { v: 'current', label: 'Current page' }], scope, 'data-scope')}` : ''}
      <label class="fx-check"><input type="checkbox" id="expAnimate" ${animate ? 'checked' : ''}> Include object animations</label>
      <p class="fx-hint">Records a WebM video in real time — keep this tab visible until it finishes.</p>`;
  }

  function updateDims() {
    const dims = card.querySelector('#expDims');
    if (!dims) return;
    dims.textContent = `${state.w * scale} × ${state.h * scale} px · ${format === 'jpeg' ? 'JPG' : 'PNG'}`;
  }

  function bindOptions() {
    card.querySelectorAll('#expScale button').forEach(b => b.addEventListener('click', () => {
      scale = Number(b.dataset.s);
      card.querySelectorAll('#expScale button').forEach(x => x.classList.toggle('on', x === b));
      updateDims();
    }));
    card.querySelectorAll('#expQuality button').forEach(b => b.addEventListener('click', () => {
      high = b.dataset.q === 'high';
      card.querySelectorAll('#expQuality button').forEach(x => x.classList.toggle('on', x === b));
    }));
    card.querySelectorAll('#expScope button').forEach(b => b.addEventListener('click', () => {
      scope = b.dataset.scope;
      card.querySelectorAll('#expScope button').forEach(x => x.classList.toggle('on', x === b));
    }));
    card.querySelectorAll('#expRes button').forEach(b => b.addEventListener('click', () => {
      res = Number(b.dataset.res);
      card.querySelectorAll('#expRes button').forEach(x => x.classList.toggle('on', x === b));
    }));
    card.querySelectorAll('#expHold button').forEach(b => b.addEventListener('click', () => {
      hold = Number(b.dataset.hold);
      card.querySelectorAll('#expHold button').forEach(x => x.classList.toggle('on', x === b));
    }));
    const tr = card.querySelector('#expTransparent');
    if (tr) tr.addEventListener('change', () => { transparent = tr.checked; });
    const an = card.querySelector('#expAnimate');
    if (an) an.addEventListener('change', () => { animate = an.checked; });
    updateDims();
  }

  function render() {
    card.querySelectorAll('#expFormat button').forEach(b => b.classList.toggle('on', b.dataset.f === format));
    goLabel.textContent = format === 'video' ? 'Export video'
      : format === 'pdf' ? 'Export PDF'
        : format === 'pptx' ? 'Export PPTX' : 'Download';
    optsHost.innerHTML = optionsHTML();
    bindOptions();
  }

  card.querySelectorAll('#expFormat button').forEach(b => b.addEventListener('click', () => {
    format = b.dataset.f;
    if ((format === 'pdf' || format === 'pptx') && pageCount > 1) scope = 'all';
    render();
  }));

  render();

  card.querySelector('#expGo').addEventListener('click', () => {
    const name = card.querySelector('#expName').value.trim() || 'design';
    const docName = $('#docName');
    if (docName) docName.value = name;
    closeModal();

    if (format === 'png' || format === 'jpeg') {
      downloadImage({ format, multiplier: scale, transparent });
      return;
    }

    if (format === 'pdf' || format === 'pptx') {
      saveCurrentPage();
      const pages = scope === 'current' ? [curPage()] : state.pages;
      const opts = { pages, high, name };
      if (format === 'pdf') fxExportPDF(opts); else fxExportPPTX(opts);
      return;
    }

    saveCurrentPage();
    const pages = scope === 'current' ? [curPage()] : state.pages;
    const progress = fxProgress('Exporting video', 'Preparing frames…');
    fxExportVideo({ pages, maxSide: res, hold, animate, name, progress })
      .then(() => progress.close())
      .catch(() => { progress.close(); toast('Video export failed'); });
  });
}

/* --------------------------------------------------------------- size modal */
function openSizeModal() {
  const card = openModal(`
    <h3>Resize page</h3>
    <p class="modal-sub">Pick a ratio or a preset — your objects keep their positions.</p>

    <div class="size-group size-group-top">Aspect ratio</div>
    <div class="ratio-row">
      ${RATIOS.map(r => {
        const [bw, bh] = ratioBox(r);
        return `<button class="ratio-opt" data-ratio="${r.id}" title="${r.name} ${r.id}">
          <i style="width:${bw}px;height:${bh}px"></i><b>${r.id}</b>
        </button>`;
      }).join('')}
    </div>

    <div class="size-group size-group-top" style="margin-top:14px">Presets</div>
    <div class="size-list">
      ${['Social', 'Video', 'Work', 'Print', 'Web'].map(g => {
        const items = PAGE_PRESETS.filter(p => p.group === g);
        if (!items.length) return '';
        return `<div class="size-group">${g}</div>` + items.map(p => (
          `<button class="size-opt" data-preset="${p.id}" data-size="${p.w}x${p.h}">
            <b>${p.name}</b><small>${p.w} × ${p.h} · ${ratioLabel(p.w, p.h)}</small>
          </button>`
        )).join('');
      }).join('')}
    </div>

    <div class="p-grid" style="margin-top:14px">
      <label class="field"><span>W</span><input type="number" id="szW" value="${state.w}" min="40" max="6000"></label>
      <label class="field"><span>H</span><input type="number" id="szH" value="${state.h}" min="40" max="6000"></label>
    </div>
    <p class="ratio-readout">Current ratio <b id="szRatio"></b></p>
    <div class="modal-actions">
      <button class="tb-btn ghost" data-close>Cancel</button>
      <button class="tb-btn primary" id="szGo">Apply size</button>
    </div>
  `);

  const wEl = card.querySelector('#szW');
  const hEl = card.querySelector('#szH');
  const num = (el, fallback) => clamp(parseInt(el.value, 10) || fallback, 40, 6000);
  let pickedId = (presetMatch(state.w, state.h) || {}).id || '';

  const syncHighlights = () => {
    const w = num(wEl, state.w);
    const h = num(hEl, state.h);
    card.querySelectorAll('[data-preset]').forEach(x => {
      x.classList.toggle('on', x.dataset.preset === pickedId);
    });
    const cr = currentRatio(w, h);
    card.querySelectorAll('[data-ratio]').forEach(x => {
      x.classList.toggle('on', !!cr && cr.id === x.dataset.ratio);
    });
    card.querySelector('#szRatio').textContent = ratioLabel(w, h);
  };

  card.querySelectorAll('[data-ratio]').forEach(b => b.addEventListener('click', () => {
    const r = RATIOS.find(rr => rr.id === b.dataset.ratio);
    if (!r) return;
    const { w, h } = sizeForRatio(r, num(wEl, state.w), num(hEl, state.h));
    wEl.value = w; hEl.value = h;
    pickedId = (presetMatch(w, h) || {}).id || '';
    syncHighlights();
  }));

  card.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
    const [w, h] = b.dataset.size.split('x');
    wEl.value = w; hEl.value = h;
    pickedId = b.dataset.preset;
    syncHighlights();
  }));

  const onType = () => {
    pickedId = (presetMatch(num(wEl, state.w), num(hEl, state.h)) || {}).id || '';
    syncHighlights();
  };
  wEl.addEventListener('input', onType);
  hEl.addEventListener('input', onType);
  syncHighlights();

  card.querySelector('#szGo').addEventListener('click', () => {
    const w = num(wEl, state.w);
    const h = num(hEl, state.h);
    setPageSize(w, h);
    fit();
    snapshot();
    closeModal();
    renderProps();
    renderPanel(state.tab);
    toast(`Page set to ${w} × ${h} · ${ratioLabel(w, h)}`);
  });
}

/* ------------------------------------------------------------------ present */
function closePresent() {
  $('#present').classList.remove('open');
  $('#presentImg').src = '';
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => { /* ignore */ });
  }
}

/* ----------------------------------------------------------------- toolbar */
function wireToolbar() {
  $('#btnUndo').addEventListener('click', undo);
  $('#btnRedo').addEventListener('click', redo);

  $('#zoomIn').addEventListener('click', () => { state.fit = false; applyZoom(state.zoom * 1.2); });
  $('#zoomOut').addEventListener('click', () => { state.fit = false; applyZoom(state.zoom / 1.2); });
  $('#zoomLabel').addEventListener('click', () => { state.fit = false; applyZoom(1); });
  $('#zoomFit').addEventListener('click', fit);

  $('#btnSize').addEventListener('click', openSizeModal);
  $('#btnDownload').addEventListener('click', openExportModal);
  $('#btnPresent').addEventListener('click', present);
  $('#btnSave').addEventListener('click', downloadProject);
  $('#btnLoad').addEventListener('click', () => $('#jsonInput').click());
  $('#btnOpen2')?.addEventListener('click', () => $('#jsonInput').click());

  $('#pagePrev')?.addEventListener('click', () => goPage(-1));
  $('#pageNext')?.addEventListener('click', () => goPage(1));
  $('#pageAddQuick')?.addEventListener('click', () => addPage());
  $('#pageNum')?.addEventListener('click', () => openTab('pages'));
  $('#pageNumLabel')?.addEventListener('click', () => openTab('pages'));
  $('#presentPrev')?.addEventListener('click', () => presentGo(-1));
  $('#presentNext')?.addEventListener('click', () => presentGo(1));

  $('#panelClose').addEventListener('click', closeSheets);
  $('#propsClose').addEventListener('click', closeSheets);
  $('#backdrop').addEventListener('click', closeSheets);
  $('#presentClose').addEventListener('click', closePresent);

  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  $('#modalCard').addEventListener('click', e => {
    if (e.target.closest('[data-close]')) closeModal();
  });

  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) $('#present').classList.remove('open');
  });

  const docName = $('#docName');
  docName.addEventListener('input', () => {
    document.title = `${docName.value || 'Untitled design'} — Kanvas`;
  });

  document.addEventListener('change', e => {
    if (e.target.id === 'fileInput') {
      Array.from(e.target.files || []).forEach(addImageFromFile);
      e.target.value = '';
    }
    if (e.target.id === 'jsonInput') {
      const f = e.target.files && e.target.files[0];
      if (f) openProject(f);
      e.target.value = '';
    }
  });

  $('#stage').addEventListener('wheel', e => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    state.fit = false;
    applyZoom(state.zoom * (e.deltaY < 0 ? 1.1 : 0.9));
  }, { passive: false });

  /* drag & drop images */
  const ws = $('#workspace');
  ['dragenter', 'dragover'].forEach(ev => ws.addEventListener(ev, e => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }));
  ws.addEventListener('drop', e => {
    e.preventDefault();
    Array.from(e.dataTransfer.files || []).forEach(addImageFromFile);
  });

  document.addEventListener('paste', e => {
    const items = Array.from((e.clipboardData && e.clipboardData.items) || []);
    const img = items.find(i => i.type && i.type.startsWith('image/'));
    if (img) addImageFromFile(img.getAsFile());
  });

  window.addEventListener('beforeunload', () => {
    try {
      flush();
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(serializeDoc({ save: false })));
    } catch (err) { /* ignore */ }
  });
}

/* ----------------------------------------------------------------- keyboard */
function isTypingTarget(t) {
  if (!t) return false;
  const tag = (t.tagName || '').toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable;
}

function nudgeObjects(dx, dy) {
  const objs = canvas.getActiveObjects();
  if (!objs.length) return false;
  objs.forEach(o => {
    if (o.locked) return;
    o.set({ left: o.left + dx, top: o.top + dy });
    o.setCoords();
  });
  canvas.requestRenderAll();
  syncPropFields();
  commit();
  return true;
}

function wireKeyboard() {
  document.addEventListener('keydown', e => {
    if (document.body.classList.contains('view-home')) {
      if (e.key === 'Escape' && $('#modal').classList.contains('open')) closeModal();
      return;
    }
    const typing = isTypingTarget(e.target);
    const active = canvas.getActiveObject();
    const editing = !!(active && active.isEditing);
    const mod = e.ctrlKey || e.metaKey;
    const key = (e.key || '').toLowerCase();

    if (mod && key === 'z') {
      e.preventDefault();
      if (e.shiftKey) redo(); else undo();
      return;
    }
    if (mod && key === 'y') { e.preventDefault(); redo(); return; }
    if (mod && key === 's') { e.preventDefault(); downloadProject(); return; }
    if (mod && key === 'd') { e.preventDefault(); duplicateSelected(); return; }
    if (mod && key === 'a' && !typing) {
      e.preventDefault();
      selectOnly(canvas.getObjects().filter(o => o.selectable));
      return;
    }

    if (key === 'escape') {
      if ($('#present').classList.contains('open')) { closePresent(); return; }
      if ($('#modal').classList.contains('open')) { closeModal(); return; }
      closeSheets();
      canvas.discardActiveObject();
      canvas.requestRenderAll();
      return;
    }

    if ($('#present').classList.contains('open')) {
      if (key === 'arrowright' || key === 'pagedown' || key === ' ') { e.preventDefault(); presentGo(1); return; }
      if (key === 'arrowleft' || key === 'pageup') { e.preventDefault(); presentGo(-1); return; }
    }

    if (typing || editing) return;

    if (key === 'pageup') { e.preventDefault(); goPage(-1); return; }
    if (key === 'pagedown') { e.preventDefault(); goPage(1); return; }

    if (key === 'delete' || key === 'backspace') {
      if (canvas.getActiveObjects().length) { e.preventDefault(); removeSelected(); }
      return;
    }

    if (key.startsWith('arrow')) {
      const step = e.shiftKey ? 10 : 1;
      let dx = 0, dy = 0;
      if (key === 'arrowleft') dx = -step;
      if (key === 'arrowright') dx = step;
      if (key === 'arrowup') dy = -step;
      if (key === 'arrowdown') dy = step;
      if (dx || dy) { e.preventDefault(); nudgeObjects(dx, dy); }
    }
  });
}

/* --------------------------------------------------------------------- init */
function init() {
  buildRail();
  wireToolbar();
  wireKeyboard();
  renderPanel('templates');
  updateTabUI();
  initHome();

  const params = new URLSearchParams(location.search);
  const demo = params.get('demo');
  let openedDirect = false;

  if (demo) {
    const t = TEMPLATES.find(x => x.id === demo);
    if (t) {
      const dn = $('#docName');
      if (dn) dn.value = t.name;
      applyTemplate(t);
      openedDirect = true;
    }
  }

  let restored = false;
  try {
    const saved = localStorage.getItem(AUTOSAVE_KEY);
    if (!openedDirect && saved && saved.length > 30) {
      let data = null;
      try { data = JSON.parse(saved); } catch (e) { data = null; }
      if (data && loadDoc(data)) { restored = true; homeState.hasProject = true; }
    }
  } catch (e) { restored = false; }

  if (!openedDirect && !restored) newBlank(1080, 1080, '#ffffff');
  renderProps();

  if (openedDirect || params.get('editor') === '1') {
    showEditor();
  } else {
    showHome();
    requestAnimationFrame(() => { canvas.calcOffset(); });
  }

  window.addEventListener('resize', debounce(() => {
    if (document.body.classList.contains('view-home')) return;
    if (state.fit) fit();
    canvas.calcOffset();
  }, 120));
}

init();
