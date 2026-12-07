/* ============================================================================
   Kanvas — Canva-style home screen
   Renders the home view, filters templates, and switches between home/editor.
   ========================================================================== */
'use strict';

/* ------------------------------------------------------------------- icons */
const HOME_ICONS = {
  panel: '<path d="M15 5 8 12l7 7"/><path d="M20 4v16"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.8V21h14V9.8"/><path d="M9.5 21v-6h5v6"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6"/>',
  dots: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  bell: '<path d="M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  video: '<rect x="3" y="6" width="12" height="12" rx="3"/><path d="m15 10 6-3v10l-6-3z"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/><path d="M3 12h18"/>',
  heart: '<path d="M12 20.5S3 15 3 9.5A4.8 4.8 0 0 1 12 7a4.8 4.8 0 0 1 9 2.5C21 15 12 20.5 12 20.5z"/>',
  cap: '<path d="m2.5 9 9.5-4.5L21.5 9 12 13.5z"/><path d="M6 11v5c0 1.6 2.7 3 6 3s6-1.4 6-3v-5"/>',
  play: '<path d="m8 5 11 7-11 7z"/>',
  arrowRight: '<path d="M4 12h15"/><path d="m14 6 6 6-6 6"/>'
};

function homeIcon(name, cls = '') {
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${HOME_ICONS[name] || ''}</svg>`;
}

/* ------------------------------------------------------------------- data */
const HOME_RAIL = [
  { act: 'create', label: 'Create', icon: 'plus', cls: 'hr-create' },
  { act: 'home', label: 'Home', icon: 'home' },
  { act: 'projects', label: 'Projects', icon: 'folder' },
  { act: 'templates', label: 'Templates', icon: 'grid' },
  { act: 'more', label: 'More', icon: 'dots' }
];

const HOME_CATS = [
  { id: 'video', label: 'Video', icon: 'video', cat: 'Video', color: '#ff2d95' },
  { id: 'business', label: 'Business', icon: 'briefcase', cat: 'Business', color: '#007ba7' },
  { id: 'social', label: 'Social media', icon: 'heart', cat: 'Instagram', color: '#ff6ab5' },
  { id: 'education', label: 'Education', icon: 'cap', cat: 'Education', color: '#3aa3c7' }
];

const HOME_EXPLORE = [
  { label: 'Invoice', tpl: 'letterhead', g: ['#d9f2f8', '#bfe6f1'] },
  { label: 'Document', tpl: 'resume', g: ['#ffe4f1', '#ffc9e2'] },
  { label: 'Landscape Video', tpl: 'thumb', g: ['#e3e8ea', '#d3dade'] },
  { label: 'YouTube Shorts', tpl: 'yt-shorts', g: ['#ffd9ec', '#ffb8d9'] },
  { label: 'Poster', tpl: 'festival', g: ['#d9f2f8', '#aedce9'] },
  { label: 'Presentation', tpl: 'pitch', g: ['#f0f2f3', '#dfe5e8'] },
  { label: 'Instagram Post', tpl: 'sale', g: ['#ffe4f1', '#ffc2df'] },
  { label: 'Your Story', tpl: 'story-drop', g: ['#d9f2f8', '#c4e9f3'] },
  { label: 'Logo', tpl: 'logo', g: ['#e6eaec', '#d5dcdf'] },
  { label: 'Link in Bio', tpl: 'app-launch', g: ['#ffd9ec', '#ffbfdd'] }
];

const HOME_INSPIRED = [
  { tpl: 'ig-collage', g: ['#d9f2f8', '#b8e3ef'] },
  { tpl: 'story-poll', g: ['#ffe4f1', '#ffc7e1'] },
  { tpl: 'festival', g: ['#e3e8ea', '#d1d9dc'] },
  { tpl: 'logo', g: ['#ffd9ec', '#ffbddb'] }
];

const homeState = { cat: null, q: '', hasProject: false };

let homeReady = false;
let homeGridIO = null;

/* ----------------------------------------------------------------- helpers */
const homeTpl = id => TEMPLATES.find(t => t.id === id);

function homeFiltered() {
  const q = homeState.q.trim().toLowerCase();
  return TEMPLATES.filter(t => {
    if (homeState.cat && t.cat !== homeState.cat) return false;
    if (!q) return true;
    return `${t.name} ${t.cat} ${t.theme}`.toLowerCase().includes(q);
  });
}

function readAutosave() {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    if (!raw || raw.length < 30) return null;
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.pages) || !data.pages.length) return null;
    return data;
  } catch (e) {
    return null;
  }
}

/* ---------------------------------------------------------- thumbnail pump */
const homeThumbQueue = [];
let homeThumbBusy = false;

function queueThumb(el, t) {
  if (!el || !t) return;
  homeThumbQueue.push({ el, t });
  if (!homeThumbBusy) pumpThumbs();
}

function pumpThumbs() {
  const job = homeThumbQueue.shift();
  if (!job) { homeThumbBusy = false; return; }
  homeThumbBusy = true;
  const idle = window.requestIdleCallback || (fn => setTimeout(fn, 24));
  idle(() => {
    try {
      if (job.el.isConnected) {
        const url = templateThumb(job.t);
        const img = job.el.querySelector('img');
        if (img && url) {
          img.onload = () => img.classList.add('loaded');
          img.src = url;
          if (img.complete) img.classList.add('loaded');
        }
      }
    } catch (e) { /* ignore */ }
    pumpThumbs();
  }, { timeout: 500 });
}

/* --------------------------------------------------------------- rendering */
function renderHomeRail() {
  const rail = $('#homeRail');
  if (!rail) return;
  rail.innerHTML = `
    <button class="hr-collapse" id="homeRailCollapse" title="Collapse menu" aria-label="Collapse menu">${homeIcon('panel')}</button>
    <div class="hr-items">
      ${HOME_RAIL.map(item => `
        <button class="hr-item ${item.cls || ''}" data-home-act="${item.act}" title="${esc(item.label)}">
          <span class="hr-ic">${homeIcon(item.icon)}</span>
          <span class="hr-label">${esc(item.label)}</span>
        </button>`).join('')}
    </div>
    <div class="hr-bottom">
      <button class="hr-bell" id="homeBell" title="Notifications" aria-label="Notifications">${homeIcon('bell')}</button>
      <div class="hr-avatar" title="Kanvas account">K</div>
    </div>
  `;

  rail.querySelector('#homeRailCollapse').addEventListener('click', () => {
    rail.classList.toggle('collapsed');
    rail.querySelector('#homeRailCollapse').setAttribute('aria-expanded', String(!rail.classList.contains('collapsed')));
  });
  rail.querySelector('#homeBell').addEventListener('click', () => {
    toast('Abhi koi nayi notification nahi hai');
  });
  rail.querySelectorAll('[data-home-act]').forEach(btn => {
    btn.addEventListener('click', () => homeRailAction(btn.dataset.homeAct));
  });
}

function renderHomeChips() {
  const host = $('#homeCats');
  if (!host) return;
  host.innerHTML = HOME_CATS.map(c => `
    <button class="home-cat" data-home-cat="${c.id}" style="--c:${c.color}">
      ${homeIcon(c.icon)}<span>${esc(c.label)}</span>
    </button>`).join('');
  host.querySelectorAll('[data-home-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      const c = HOME_CATS.find(x => x.id === btn.dataset.homeCat);
      if (!c) return;
      homeState.cat = homeState.cat === c.cat ? null : c.cat;
      syncHomeFilters();
      renderHomeGrid();
      scrollToTemplates();
    });
  });
  syncHomeFilters();
}

function renderHomeExplore() {
  const row = $('#exploreRow');
  if (!row) return;
  row.innerHTML = HOME_EXPLORE.map(item => {
    const t = homeTpl(item.tpl);
    if (!t) return '';
    return `<button class="explore-card" data-home-tpl="${t.id}" style="--g1:${item.g[0]};--g2:${item.g[1]}">
      <span class="explore-name">${esc(item.label)}</span>
      <span class="explore-art"><img alt=""></span>
    </button>`;
  }).join('');
  row.querySelectorAll('.explore-card').forEach(card => {
    card.addEventListener('click', () => openHomeTemplate(card.dataset.homeTpl));
    queueThumb(card.querySelector('.explore-art'), homeTpl(card.dataset.homeTpl));
  });
}

function renderHomeInspired() {
  const grid = $('#inspiredGrid');
  if (!grid) return;
  grid.innerHTML = HOME_INSPIRED.map(item => {
    const t = homeTpl(item.tpl);
    if (!t) return '';
    return `<button class="inspired-card" data-home-tpl="${t.id}" style="--g1:${item.g[0]};--g2:${item.g[1]}">
      <span class="inspired-name">${esc(t.name)}</span>
      <span class="inspired-art"><img alt=""></span>
    </button>`;
  }).join('');
  grid.querySelectorAll('.inspired-card').forEach(card => {
    card.addEventListener('click', () => openHomeTemplate(card.dataset.homeTpl));
    queueThumb(card.querySelector('.inspired-art'), homeTpl(card.dataset.homeTpl));
  });
}

function renderHomeGrid() {
  const grid = $('#homeTplGrid');
  const count = $('#homeCount');
  if (!grid) return;
  const list = homeFiltered();

  if (count) count.textContent = `${list.length} template${list.length === 1 ? '' : 's'}`;

  if (!list.length) {
    grid.innerHTML = `<div class="home-empty">Koi template nahi mila — search clear karke dobara try karo.</div>`;
    if (homeGridIO) { homeGridIO.disconnect(); homeGridIO = null; }
    return;
  }

  grid.innerHTML = list.map(t => `
    <button class="home-tpl-card" data-home-tpl="${t.id}" title="${esc(t.name)}">
      <span class="home-tpl-thumb" data-tpl="${t.id}"><img alt=""></span>
      <span class="home-tpl-name">${esc(t.name)}</span>
      <span class="home-tpl-meta">${esc(t.cat)} · ${t.w}×${t.h} · ${ratioLabel(t.w, t.h)}</span>
    </button>`).join('');

  grid.querySelectorAll('[data-home-tpl]').forEach(card => {
    card.addEventListener('click', () => openHomeTemplate(card.dataset.homeTpl));
  });

  const thumbs = $$('#homeTplGrid .home-tpl-thumb');
  if (!('IntersectionObserver' in window)) {
    thumbs.forEach(el => queueThumb(el, homeTpl(el.dataset.tpl)));
    return;
  }
  if (homeGridIO) homeGridIO.disconnect();
  homeGridIO = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      homeGridIO.unobserve(entry.target);
      queueThumb(entry.target, homeTpl(entry.target.dataset.tpl));
    });
  }, { root: $('#homeMain'), rootMargin: '420px 0px' });
  thumbs.forEach(el => homeGridIO.observe(el));
}

function renderHomeResume() {
  const wrap = $('#homeResume');
  if (!wrap) return;
  const data = readAutosave();
  if (!data || !homeState.hasProject) {
    wrap.hidden = true;
    wrap.innerHTML = '';
    return;
  }
  const pages = data.pages.length;
  const name = data.name || 'Untitled design';
  wrap.hidden = false;
  wrap.innerHTML = `
    <div class="home-resume-card">
      <div class="home-resume-art">${esc(name.trim().charAt(0).toUpperCase() || 'K')}</div>
      <div class="home-resume-info">
        <span class="home-resume-kicker">Pick up where you left off</span>
        <strong>${esc(name)}</strong>
        <span>${pages} page${pages === 1 ? '' : 's'} · saved on this device</span>
      </div>
      <button class="home-resume-btn" id="homeResumeBtn">${homeIcon('play')}<span>Resume</span></button>
    </div>`;
  wrap.querySelector('#homeResumeBtn').addEventListener('click', resumeLastProject);
}

/* ------------------------------------------------------------------ filters */
function syncHomeFilters() {
  $$('#homeCats .home-cat').forEach(btn => {
    const c = HOME_CATS.find(x => x.id === btn.dataset.homeCat);
    btn.classList.toggle('on', !!c && c.cat === homeState.cat);
  });

  const filtering = !!homeState.cat || !!homeState.q.trim();
  const explore = $('#exploreSection');
  const inspired = $('#inspiredSection');
  if (explore) explore.hidden = filtering;
  if (inspired) inspired.hidden = filtering;
}

function resetHomeFilters() {
  homeState.cat = null;
  homeState.q = '';
  const input = $('#homeSearch');
  if (input) input.value = '';
  syncHomeFilters();
  renderHomeGrid();
}

function scrollToTemplates() {
  const sec = $('#allTemplatesSection');
  if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ------------------------------------------------------------------- views */
function setRailActive(act) {
  $$('#homeRail .hr-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.homeAct === act);
  });
}

function setHomeTab(name) {
  $$('#homeView [data-home-tab]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.homeTab === name);
  });
}

function showHome() {
  const fromEditor = !document.body.classList.contains('view-home');
  if (typeof flush === 'function') flush();
  try {
    if (typeof serializeDoc === 'function') {
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(serializeDoc({ save: false })));
    }
  } catch (e) { /* ignore */ }

  document.body.classList.add('view-home');
  if (typeof closeModal === 'function') closeModal();
  if (typeof closeSheets === 'function') closeSheets();
  if (typeof closePresent === 'function') closePresent();

  setRailActive('home');
  setHomeTab('home');
  resetHomeFilters();
  if (fromEditor) homeState.hasProject = true;
  renderHomeResume();
  const main = $('#homeMain');
  if (main) main.scrollTop = 0;
  document.title = 'Kanvas — Design Studio';
}

function showEditor() {
  document.body.classList.remove('view-home');
  if (typeof closeModal === 'function') closeModal();

  const refit = () => {
    if (document.body.classList.contains('view-home')) return;
    if (typeof fit === 'function') fit();
    if (typeof canvas !== 'undefined') canvas.calcOffset();
  };
  requestAnimationFrame(refit);
  setTimeout(refit, 90);

  const dn = $('#docName');
  document.title = `${(dn && dn.value) || 'Untitled design'} — Kanvas`;
}

/* ----------------------------------------------------------------- actions */
function openHomeTemplate(id) {
  const t = homeTpl(id);
  if (!t) return;
  const dn = $('#docName');
  if (dn) dn.value = t.name;
  applyTemplate(t);
  showEditor();
  toast(`${t.name} template khul gaya`);
}

function createBlankFromHome() {
  const dn = $('#docName');
  if (dn) dn.value = 'Untitled design';
  newBlank(1080, 1080, '#ffffff');
  showEditor();
  toast('Naya blank design ready');
}

function resumeLastProject() {
  const data = readAutosave();
  if (!data) {
    toast('Koi saved design nahi mila');
    renderHomeResume();
    return;
  }
  if (loadDoc(data, () => { toast('Design resume ho gaya'); })) showEditor();
}

function homeRailAction(act) {
  if (act === 'create') { createBlankFromHome(); return; }
  if (act === 'home') { showHome(); return; }
  if (act === 'projects') {
    if (typeof fxOpenProjectsModal === 'function') fxOpenProjectsModal();
    else resumeLastProject();
    return;
  }
  if (act === 'templates') {
    resetHomeFilters();
    setRailActive('templates');
    setHomeTab('templates');
    scrollToTemplates();
    return;
  }
  toast('Aur features jald aa rahe hain');
}

function openHomeHelp() {
  if (typeof openModal !== 'function') return;
  openModal(`
    <h3>Kanvas — quick help</h3>
    <p class="modal-sub">Sab kuch offline, browser me hi chalta hai.</p>
    <div class="home-help-list">
      <div><b>Create</b> — naya blank design (1080×1080).</div>
      <div><b>Templates</b> — 60 ready designs, 9 categories.</div>
      <div><b>Search</b> — naam, category ya theme se filter karo.</div>
      <div><b>Editor</b> — double-click text, drag to move, Ctrl+Z undo.</div>
      <div><b>Pages</b> — editor ke niche “Add page”; Page Up/Down se switch.</div>
      <div><b>Download</b> — PNG/JPG, PDF, PPTX aur WebM video.</div>
      <div><b>Animate</b> — object presets, page transitions aur animated present mode.</div>
      <div><b>History</b> — versions device par save hote hain; Projects se restore karo.</div>
      <div><b>Background remover</b> — image select karke Design panel me Remove dabao.</div>
    </div>
    <div class="modal-actions">
      <button class="tb-btn primary" data-close>Samajh gaya</button>
    </div>
  `);
}

/* -------------------------------------------------------------------- init */
function initHome() {
  if (homeReady) return;
  const host = $('#homeView');
  if (!host) return;
  homeReady = true;

  host.innerHTML = `
    <aside class="home-rail" id="homeRail" aria-label="Home navigation"></aside>
    <div class="home-main" id="homeMain">
      <header class="home-hero">
        <h1 class="home-title">What will you <span class="script">Kanvas</span> today?</h1>

        <div class="home-tabs">
          <button class="home-tab active" data-home-tab="home">${homeIcon('home')}<span>Home</span></button>
          <button class="home-tab" data-home-tab="templates">${homeIcon('grid')}<span>Templates</span></button>
        </div>

        <div class="home-search-wrap">
          ${homeIcon('search')}
          <input id="homeSearch" class="home-search" type="search" autocomplete="off"
                 placeholder="Search templates, posters, videos, logos…" aria-label="Search templates" />
        </div>

        <div class="home-cats" id="homeCats"></div>
      </header>

      <div class="home-resume" id="homeResume" hidden></div>

      <section class="home-section" id="exploreSection">
        <div class="home-section-head">
          <h2>Explore templates</h2>
          <div class="home-arrows">
            <button data-explore="-1" title="Scroll left" aria-label="Scroll left">‹</button>
            <button data-explore="1" title="Scroll right" aria-label="Scroll right">›</button>
          </div>
        </div>
        <div class="explore-row" id="exploreRow"></div>
      </section>

      <section class="home-section" id="inspiredSection">
        <div class="home-section-head">
          <h2>Inspired by your designs</h2>
        </div>
        <div class="inspired-grid" id="inspiredGrid"></div>
      </section>

      <section class="home-section" id="allTemplatesSection">
        <div class="home-section-head">
          <h2>All templates</h2>
          <span class="home-count" id="homeCount"></span>
        </div>
        <div class="home-tpl-grid" id="homeTplGrid"></div>
      </section>
    </div>

    <button class="home-help" id="homeHelp" title="Help" aria-label="Help">?</button>
  `;

  renderHomeRail();
  renderHomeChips();
  renderHomeExplore();
  renderHomeInspired();
  renderHomeGrid();
  renderHomeResume();

  $('#homeHelp').addEventListener('click', openHomeHelp);
  $('#homeSearch').addEventListener('input', debounce(() => {
    homeState.q = $('#homeSearch').value || '';
    syncHomeFilters();
    renderHomeGrid();
  }, 160));
  $('#homeSearch').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      scrollToTemplates();
    }
  });

  $$('#homeView [data-home-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      setHomeTab(btn.dataset.homeTab);
      if (btn.dataset.homeTab === 'templates') {
        resetHomeFilters();
        setRailActive('templates');
        scrollToTemplates();
      } else {
        showHome();
      }
    });
  });

  $$('#homeView [data-explore]').forEach(btn => {
    btn.addEventListener('click', () => {
      const row = $('#exploreRow');
      if (row) row.scrollBy({ left: Number(btn.dataset.explore) * 640, behavior: 'smooth' });
    });
  });

  $('#btnHome')?.addEventListener('click', showHome);
  $('#brandHome')?.addEventListener('click', showHome);
}
