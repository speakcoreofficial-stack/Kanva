/* ============================================================================
   Kanvas — right side "Design" panel (page + object properties)
   ========================================================================== */
'use strict';

const ALIGN_ICONS = {
  left:    '<path d="M4 3v18"/><rect x="8" y="7" width="11" height="10" rx="1.5"/>',
  hcenter: '<path d="M12 3v18"/><rect x="4" y="7" width="16" height="10" rx="1.5"/>',
  right:   '<path d="M20 3v18"/><rect x="5" y="7" width="11" height="10" rx="1.5"/>',
  top:     '<path d="M3 4h18"/><rect x="7" y="8" width="10" height="11" rx="1.5"/>',
  vcenter: '<path d="M3 12h18"/><rect x="7" y="4" width="10" height="16" rx="1.5"/>',
  bottom:  '<path d="M3 20h18"/><rect x="7" y="5" width="10" height="11" rx="1.5"/>'
};

function toHex(c) {
  if (typeof c !== 'string') return '#007ba7';
  if (/^#[0-9a-f]{6}$/i.test(c)) return c;
  if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
  return '#007ba7';
}

function isTextObj(o) { return o.type === 'i-text' || o.type === 'textbox' || o.type === 'text'; }
function isImageObj(o) { return o.type === 'image'; }

/* ------------------------------------------------------------------- root */
function renderProps() {
  const body = $('#propsBody');
  if (!body) return;
  const objs = canvas.getActiveObjects();

  if (!objs.length) { body.innerHTML = pagePropsHTML(); bindPageProps(); return; }
  if (objs.length > 1) { body.innerHTML = multiPropsHTML(objs); bindMultiProps(); return; }

  const o = objs[0];
  body.innerHTML = objectPropsHTML(o);
  bindObjectProps(o);
}

/* --------------------------------------------------------------- page view */
function pagePropsHTML() {
  const current = typeof canvas.backgroundColor === 'string' ? canvas.backgroundColor.toLowerCase() : '';
  const presetMatch = PAGE_PRESETS.find(p => p.w === state.w && p.h === state.h);
  const total = state.pages.length || 1;
  const idx = state.pages.length ? state.page : 0;
  return `
    <div class="p-section">
      <div class="p-title">Pages <span class="ratio-tag">${total}</span></div>
      <div class="page-props-row">
        <button class="mini-btn" id="propPrevPage" title="Previous page" ${idx <= 0 ? 'disabled' : ''}>‹</button>
        <span class="page-props-now">Page ${idx + 1} of ${total}</span>
        <button class="mini-btn" id="propNextPage" title="Next page" ${idx >= total - 1 ? 'disabled' : ''}>›</button>
      </div>
      <button class="mini-btn wide" id="propAddPage" style="margin-top:8px">+ Add page</button>
    </div>

    <div class="p-section">
      <div class="p-title">Page <span class="ratio-tag">${ratioLabel(state.w, state.h)}</span></div>
      <div class="p-grid">
        <label class="field"><span>W</span><input type="number" id="pageW" value="${state.w}" min="40" max="6000"></label>
        <label class="field"><span>H</span><input type="number" id="pageH" value="${state.h}" min="40" max="6000"></label>
      </div>
      <label class="field" style="margin-top:8px"><span>PRESET</span>
        <select id="pagePreset">
          ${presetOptions(presetMatch ? presetMatch.id : '')}
          <option value="custom" ${presetMatch ? '' : 'selected'}>Custom · ${ratioLabel(state.w, state.h)} — ${state.w}×${state.h}</option>
        </select>
      </label>
      <button class="mini-btn wide" id="fitPage" style="margin-top:8px">Fit page to screen</button>
    </div>

    <div class="p-section">
      <div class="p-title">Background</div>
      <div class="swatches">
        ${PALETTE.map(c => `<button class="swatch ${current === c.toLowerCase() ? 'on' : ''}" data-bg="${c}" style="background:${c}" title="${c}"></button>`).join('')}
      </div>
      <div class="color-row" style="margin-top:10px">
        <label class="color-chip" style="background:${current || '#ffffff'}">
          <input type="color" id="bgCustom" value="${current || '#ffffff'}" />
        </label>
        <input class="color-hex" id="bgHex" value="${(current || '#ffffff').toUpperCase()}" maxlength="9" />
      </div>
      <div class="grad-grid" style="margin-top:10px">
        ${GRADIENTS.slice(0, 6).map((g, i) => `<button class="grad-chip" data-grad="${i}"
          style="background:linear-gradient(135deg, ${g[0]}, ${g[1]})" title="${g[0]} → ${g[1]}"></button>`).join('')}
      </div>
      <button class="mini-btn wide" data-bg-none style="margin-top:8px">Transparent background</button>
    </div>

    <div class="p-section">
      <div class="p-title">Shortcuts</div>
      <p class="empty-note">
        Click a layer to select · drag corners to resize · top handle rotates<br>
        Double-click text to edit · Ctrl+Z undo · Ctrl+D duplicate<br>
        Arrow keys nudge · Shift+arrow moves 10px
      </p>
    </div>`;
}

function bindPageProps() {
  const body = $('#propsBody');
  const w = body.querySelector('#pageW');
  const h = body.querySelector('#pageH');
  const preset = body.querySelector('#pagePreset');

  const applySize = () => {
    const nw = clamp(parseInt(w.value, 10) || state.w, 40, 6000);
    const nh = clamp(parseInt(h.value, 10) || state.h, 40, 6000);
    setPageSize(nw, nh);
    fit();
    snapshot();
    renderProps();
  };
  w.addEventListener('change', applySize);
  h.addEventListener('change', applySize);

  preset.addEventListener('change', () => {
    if (preset.value === 'custom') { openSizeModal(); return; }
    const p = presetById(preset.value);
    if (!p) return;
    setPageSize(p.w, p.h);
    fit();
    snapshot();
    renderProps();
    toast('Page resized');
  });

  body.querySelector('#fitPage').addEventListener('click', fit);

  body.querySelector('#propAddPage')?.addEventListener('click', () => addPage());
  body.querySelector('#propPrevPage')?.addEventListener('click', () => goPage(-1));
  body.querySelector('#propNextPage')?.addEventListener('click', () => goPage(1));

  body.querySelectorAll('[data-bg]').forEach(b => b.addEventListener('click', () => setBackground(b.dataset.bg)));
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
    else hex.value = toHex(canvas.backgroundColor).toUpperCase();
  });
}

/* ------------------------------------------------------------- multi select */
function multiPropsHTML(objs) {
  return `
    <div class="p-section">
      <div class="p-title">${objs.length} objects selected</div>
      <p class="empty-note" style="margin-bottom:10px">Align them to the page or to each other.</p>
      <div class="btn-row">
        ${Object.entries(ALIGN_ICONS).map(([k, svg]) =>
          `<button class="mini-btn" data-align="${k}" title="Align ${k}"><svg viewBox="0 0 24 24">${svg}</svg></button>`).join('')}
      </div>
    </div>
    <div class="p-section">
      <div class="p-title">Actions</div>
      <div class="btn-row">
        <button class="mini-btn" data-act="dupe">${icon('dupe')} Duplicate</button>
        <button class="mini-btn danger" data-act="delete">${icon('trash')} Delete</button>
      </div>
    </div>`;
}

function bindMultiProps() {
  const body = $('#propsBody');
  body.querySelectorAll('[data-align]').forEach(b => b.addEventListener('click', () => alignSelected(b.dataset.align)));
  body.querySelector('[data-act="dupe"]').addEventListener('click', duplicateSelected);
  body.querySelector('[data-act="delete"]').addEventListener('click', removeSelected);
}

/* ----------------------------------------------------------- single object */
function objectPropsHTML(o) {
  const text = isTextObj(o);
  const img = isImageObj(o);
  const isRect = o.type === 'rect';
  const fill = toHex(typeof o.fill === 'string' ? o.fill : '#6c5ce7');
  const stroke = toHex(typeof o.stroke === 'string' ? o.stroke : '#14172a');
  const opacity = Math.round((o.opacity == null ? 1 : o.opacity) * 100);
  const font = (typeof o.fontFamily === 'string' ? o.fontFamily : 'Arial').replace(/['"]/g, '');
  const hasShadow = !!o.shadow;
  const hasStroke = (o.strokeWidth || 0) > 0 && o.stroke && o.stroke !== 'transparent';

  return `
    <div class="p-section">
      <div class="p-title">${esc(layerName(o))}
        <span style="font-weight:600;letter-spacing:0;text-transform:none">${text ? 'Text' : img ? 'Image' : 'Shape'}</span>
      </div>
      <div class="p-grid">
        <label class="field"><span>X</span><input type="number" data-prop="left" value="${fmt(o.left)}"></label>
        <label class="field"><span>Y</span><input type="number" data-prop="top" value="${fmt(o.top)}"></label>
        <label class="field"><span>W</span><input type="number" data-prop="width" value="${fmt(o.getScaledWidth())}"></label>
        <label class="field"><span>H</span><input type="number" data-prop="height" value="${fmt(o.getScaledHeight())}"></label>
        <label class="field"><span>∠</span><input type="number" data-prop="angle" value="${fmt(((o.angle % 360) + 360) % 360)}"></label>
        <label class="field"><span>%</span><input type="number" data-prop="opacity" min="0" max="100" value="${opacity}"></label>
      </div>
    </div>

    <div class="p-section">
      <div class="p-title">Align &amp; order</div>
      <div class="btn-row" style="margin-bottom:8px">
        ${Object.entries(ALIGN_ICONS).map(([k, svg]) =>
          `<button class="mini-btn" data-align="${k}" title="Align ${k}"><svg viewBox="0 0 24 24">${svg}</svg></button>`).join('')}
      </div>
      <div class="btn-row">
        <button class="mini-btn" data-order="front" title="Bring to front">${icon('front')}</button>
        <button class="mini-btn" data-order="up" title="Bring forward">${icon('up')}</button>
        <button class="mini-btn" data-order="down" title="Send backward">${icon('down')}</button>
        <button class="mini-btn" data-order="back" title="Send to back">${icon('back')}</button>
      </div>
    </div>

    ${text ? `
    <div class="p-section">
      <div class="p-title">Typography</div>
      <label class="field" style="margin-bottom:8px"><span>FONT</span>
        <select data-prop="fontFamily">
          ${FONTS.map(f => `<option value="${f}" ${f === font ? 'selected' : ''}>${f}</option>`).join('')}
          ${FONTS.includes(font) ? '' : `<option value="${esc(font)}" selected>${esc(font)}</option>`}
        </select>
      </label>
      <div class="p-grid">
        <label class="field"><span>SIZE</span><input type="number" data-prop="fontSize" value="${Math.round(o.fontSize)}" min="4"></label>
        <label class="field"><span>LINE</span><input type="number" data-prop="lineHeight" value="${fmt(o.lineHeight || 1.16)}" step="0.05" min="0.6"></label>
      </div>
      <div class="btn-row" style="margin-top:8px">
        <button class="mini-btn ${Number(o.fontWeight) >= 600 ? 'on' : ''}" data-toggle="bold" title="Bold">${icon('bold')}</button>
        <button class="mini-btn ${o.fontStyle === 'italic' ? 'on' : ''}" data-toggle="italic" title="Italic">${icon('italic')}</button>
        <button class="mini-btn ${o.underline ? 'on' : ''}" data-toggle="underline" title="Underline">${icon('underline')}</button>
      </div>
      <div class="seg" style="margin-top:8px">
        ${[['left', 'alignLeft'], ['center', 'alignCenter'], ['right', 'alignRight'], ['justify', 'alignJustify']].map(([v, ic]) =>
          `<button data-textalign="${v}" class="${o.textAlign === v ? 'on' : ''}" title="${v}">${icon(ic)}</button>`).join('')}
      </div>
    </div>` : ''}

    ${img ? `
    <div class="p-section">
      <div class="p-title">Image</div>
      <div class="range-row">
        <span style="font-size:11px;color:var(--muted);font-weight:600">RADIUS</span>
        <input type="range" data-img-radius min="0" max="${Math.round(Math.min(o.width, o.height) / 2)}" value="${Math.round(o.clipPath?.rx || 0)}">
        <span class="range-val">${Math.round(o.clipPath?.rx || 0)}</span>
      </div>
      <div class="btn-row" style="margin-top:10px">
        <button class="mini-btn ${o.flipX ? 'on' : ''}" data-flip="x">Flip H</button>
        <button class="mini-btn ${o.flipY ? 'on' : ''}" data-flip="y">Flip V</button>
      </div>
    </div>

    <div class="p-section">
      <div class="p-title">Background remover</div>
      <div class="range-row">
        <span style="font-size:11px;color:var(--muted);font-weight:600">TOLERANCE</span>
        <input type="range" data-bg-tol min="4" max="90" value="24">
        <span class="range-val">24</span>
      </div>
      <div class="btn-row" style="margin-top:10px">
        <button class="mini-btn" data-bg-remove>${icon('wand')} Remove</button>
        <button class="mini-btn ${o.kanvasBgRemoved ? '' : 'is-dim'}" data-bg-restore ${o.kanvasOriginal ? '' : 'disabled'}>${icon('restore')} Restore</button>
      </div>
      <p class="empty-note">Works offline: removes the flat colour touching the image corners.</p>
    </div>` : `
    <div class="p-section">
      <div class="p-title">${text ? 'Text colour' : 'Fill'}</div>
      <div class="color-row">
        <label class="color-chip" style="background:${fill}"><input type="color" data-fill value="${fill}"></label>
        <input class="color-hex" data-fill-hex value="${fill.toUpperCase()}" maxlength="9">
      </div>
      <div class="swatches" style="margin-top:10px">
        ${PALETTE.slice(0, 12).map(c => `<button class="swatch" data-fill-swatch="${c}" style="background:${c}" title="${c}"></button>`).join('')}
      </div>
    </div>`}

    <div class="p-section">
      <div class="p-title">Effects</div>
      ${isRect ? `
      <div class="range-row" style="margin-bottom:10px">
        <span style="font-size:11px;color:var(--muted);font-weight:600">CORNER</span>
        <input type="range" data-corner min="0" max="${Math.round(Math.min(o.width, o.height) / 2)}" value="${Math.round(o.rx || 0)}">
        <span class="range-val">${Math.round(o.rx || 0)}</span>
      </div>` : ''}
      <div class="btn-row">
        <button class="mini-btn ${hasShadow ? 'on' : ''}" data-toggle="shadow">Shadow</button>
        ${text ? `<button class="mini-btn ${hasStroke ? 'on' : ''}" data-toggle="outline">Outline</button>` : ''}
      </div>
      ${hasShadow ? `<div class="range-row" style="margin-top:10px">
        <span style="font-size:11px;color:var(--muted);font-weight:600">BLUR</span>
        <input type="range" data-shadow-blur min="0" max="80" value="${Math.round(o.shadow.blur || 0)}">
        <span class="range-val">${Math.round(o.shadow.blur || 0)}</span>
      </div>` : ''}
      ${hasStroke ? `<div class="color-row" style="margin-top:10px">
        <label class="color-chip" style="background:${stroke}"><input type="color" data-stroke value="${stroke}"></label>
        <input class="color-hex" data-stroke-hex value="${stroke.toUpperCase()}" maxlength="9">
        <label class="field" style="width:74px;flex:0 0 auto"><span>W</span><input type="number" data-stroke-width value="${Math.round(o.strokeWidth || 0)}" min="0"></label>
      </div>` : ''}
    </div>

    <div class="p-section">
      <div class="btn-row">
        <button class="mini-btn" data-act="animate">${icon('anim')} Animate</button>
        <button class="mini-btn" data-act="dupe">${icon('dupe')} Duplicate</button>
        <button class="mini-btn" data-act="lock">${icon(o.locked ? 'lock' : 'unlock')} ${o.locked ? 'Unlock' : 'Lock'}</button>
        <button class="mini-btn danger" data-act="delete">${icon('trash')} Delete</button>
      </div>
    </div>`;
}

/* --------------------------------------------------------------- prop apply */
function propValue(o, p) {
  switch (p) {
    case 'width': return o.getScaledWidth();
    case 'height': return o.getScaledHeight();
    case 'opacity': return (o.opacity == null ? 1 : o.opacity) * 100;
    case 'angle': return ((o.angle % 360) + 360) % 360;
    default: return o[p];
  }
}

function applyProp(o, p, v) {
  if (p === 'left' || p === 'top') { o.set(p, v); o.setCoords(); return; }
  if (p === 'width') { o.set('scaleX', v / Math.max(1, o.width)); return; }
  if (p === 'height') { o.set('scaleY', v / Math.max(1, o.height)); return; }
  if (p === 'angle') { o.set('angle', v); return; }
  if (p === 'opacity') { o.set('opacity', clamp(v, 0, 100) / 100); return; }
  if (p === 'fontSize') { o.set('fontSize', clamp(v, 4, 1200)); return; }
  if (p === 'lineHeight') { o.set('lineHeight', clamp(v, 0.6, 4)); return; }
  if (p === 'charSpacing') { o.set('charSpacing', clamp(v, -200, 1200)); return; }
  o.set(p, v);
}

function bindObjectProps(o) {
  const body = $('#propsBody');

  $$('[data-prop]', body).forEach(inp => {
    const handler = () => {
      const p = inp.dataset.prop;
      let v = inp.type === 'number' ? parseFloat(inp.value) : inp.value;
      if (inp.type === 'number' && isNaN(v)) return;
      applyProp(o, p, v);
      canvas.requestRenderAll();
      commit();
    };
    inp.addEventListener('input', handler);
    inp.addEventListener('change', handler);
  });

  $$('[data-align]', body).forEach(b => b.addEventListener('click', () => alignSelected(b.dataset.align)));
  $$('[data-order]', body).forEach(b => b.addEventListener('click', () => orderSelected(b.dataset.order)));

  $$('[data-textalign]', body).forEach(b => b.addEventListener('click', () => {
    o.set('textAlign', b.dataset.textalign);
    canvas.requestRenderAll(); commit(); renderProps();
  }));

  $$('[data-toggle]', body).forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.toggle;
    if (t === 'bold') {
      o.set('fontWeight', Number(o.fontWeight) >= 600 ? '400' : '800');
    } else if (t === 'italic') {
      o.set('fontStyle', o.fontStyle === 'italic' ? 'normal' : 'italic');
    } else if (t === 'underline') {
      o.set('underline', !o.underline);
    } else if (t === 'shadow') {
      o.set('shadow', o.shadow ? null : new fabric.Shadow({ color: 'rgba(0,0,0,.35)', blur: 24, offsetX: 0, offsetY: 10 }));
    } else if (t === 'outline') {
      if (o.strokeWidth > 0 && o.stroke) { o.set('strokeWidth', 0); }
      else { o.set({ stroke: '#14172a', strokeWidth: Math.max(1, Math.round(o.fontSize * 0.02)) }); }
    }
    canvas.requestRenderAll(); commit(); renderProps();
  }));

  const fillInput = body.querySelector('[data-fill]');
  const fillHex = body.querySelector('[data-fill-hex]');
  if (fillInput) {
    fillInput.addEventListener('input', () => {
      o.set('fill', fillInput.value);
      if (fillHex) fillHex.value = fillInput.value.toUpperCase();
      canvas.requestRenderAll(); commit();
    });
    fillHex.addEventListener('change', () => {
      if (/^#[0-9a-f]{6}$/i.test(fillHex.value.trim())) {
        o.set('fill', fillHex.value.trim());
        fillInput.value = fillHex.value.trim();
        canvas.requestRenderAll(); commit();
      }
    });
    body.querySelectorAll('[data-fill-swatch]').forEach(b => b.addEventListener('click', () => {
      o.set('fill', b.dataset.fillSwatch);
      canvas.requestRenderAll(); commit(); renderProps();
    }));
  }

  const strokeInput = body.querySelector('[data-stroke]');
  const strokeHex = body.querySelector('[data-stroke-hex]');
  if (strokeInput) {
    strokeInput.addEventListener('input', () => {
      o.set('stroke', strokeInput.value);
      if (strokeHex) strokeHex.value = strokeInput.value.toUpperCase();
      canvas.requestRenderAll(); commit();
    });
    strokeHex.addEventListener('change', () => {
      if (/^#[0-9a-f]{6}$/i.test(strokeHex.value.trim())) {
        o.set('stroke', strokeHex.value.trim());
        strokeInput.value = strokeHex.value.trim();
        canvas.requestRenderAll(); commit();
      }
    });
    body.querySelector('[data-stroke-width]').addEventListener('input', ev => {
      o.set('strokeWidth', Math.max(0, parseFloat(ev.target.value) || 0));
      canvas.requestRenderAll(); commit();
    });
  }

  const radius = body.querySelector('[data-img-radius]');
  if (radius) {
    radius.addEventListener('input', () => {
      const r = Number(radius.value);
      applyImageRadius(o, r);
      radius.parentElement.querySelector('.range-val').textContent = r;
      canvas.requestRenderAll(); commit();
    });
  }

  const corner = body.querySelector('[data-corner]');
  if (corner) {
    corner.addEventListener('input', () => {
      const r = Number(corner.value);
      o.set({ rx: r, ry: r });
      corner.parentElement.querySelector('.range-val').textContent = r;
      canvas.requestRenderAll(); commit();
    });
  }

  const bgTol = body.querySelector('[data-bg-tol]');
  if (bgTol) {
    bgTol.addEventListener('input', () => {
      bgTol.parentElement.querySelector('.range-val').textContent = bgTol.value;
    });
  }

  const bgRemove = body.querySelector('[data-bg-remove]');
  if (bgRemove) {
    bgRemove.addEventListener('click', () => {
      const tol = bgTol ? Number(bgTol.value) : 24;
      fxRemoveImageBackground(o, tol);
    });
  }

  const bgRestore = body.querySelector('[data-bg-restore]');
  if (bgRestore) {
    bgRestore.addEventListener('click', () => fxRestoreImageBackground(o));
  }

  const blur = body.querySelector('[data-shadow-blur]');
  if (blur) {
    blur.addEventListener('input', () => {
      if (!o.shadow) return;
      o.shadow.blur = Number(blur.value);
      blur.parentElement.querySelector('.range-val').textContent = blur.value;
      canvas.requestRenderAll(); commit();
    });
  }

  body.querySelectorAll('[data-flip]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.flip === 'x') o.set('flipX', !o.flipX);
    else o.set('flipY', !o.flipY);
    canvas.requestRenderAll(); commit(); renderProps();
  }));

  $$('[data-act]', body).forEach(b => b.addEventListener('click', () => {
    const act = b.dataset.act;
    if (act === 'dupe') duplicateSelected();
    else if (act === 'delete') removeSelected();
    else if (act === 'lock') toggleLock();
    else if (act === 'animate') openTab('anim');
  }));
}

function applyImageRadius(o, r) {
  if (!o || o.type !== 'image') return;
  if (!r) { o.clipPath = undefined; return; }
  o.clipPath = new fabric.Rect({
    width: o.width,
    height: o.height,
    rx: r,
    ry: r,
    originX: 'center',
    originY: 'center',
    left: 0,
    top: 0
  });
  o.set('dirty', true);
}

/* ---------------------------------------------------- live field refreshing */
function syncPropFields() {
  const objs = canvas.getActiveObjects();
  if (objs.length !== 1) return;
  const o = objs[0];
  $$('[data-prop]', $('#propsBody')).forEach(inp => {
    if (document.activeElement === inp) return;
    const p = inp.dataset.prop;
    if (p === 'fontFamily' || inp.tagName === 'SELECT') return;
    const v = propValue(o, p);
    if (inp.type === 'number') inp.value = fmt(v);
    else inp.value = v;
  });
}

canvas.on('object:moving', syncPropFields);
canvas.on('object:scaling', syncPropFields);
canvas.on('object:rotating', syncPropFields);
