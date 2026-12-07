/* ============================================================================
   Kanvas — optional AI (bring your own API key)
   Providers: Google Gemini, Groq, OpenRouter, Ollama (local), custom
   OpenAI-compatible endpoint. Keys live only in this browser's localStorage.
   ========================================================================== */
'use strict';

const AI_CFG_KEY = 'kanvas.ai.v1';

const AI_PROVIDERS = {
  gemini: {
    label: 'Google Gemini',
    url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    keyUrl: 'https://aistudio.google.com/app/apikey',
    needsKey: true,
    models: ['gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-1.5-flash', 'gemini-1.5-pro']
  },
  groq: {
    label: 'Groq (fast, free tier)',
    url: 'https://api.groq.com/openai/v1/chat/completions',
    keyUrl: 'https://console.groq.com/keys',
    needsKey: true,
    models: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant']
  },
  openrouter: {
    label: 'OpenRouter (free models)',
    url: 'https://openrouter.ai/api/v1/chat/completions',
    keyUrl: 'https://openrouter.ai/keys',
    needsKey: true,
    models: ['meta-llama/llama-3.3-70b-instruct:free', 'google/gemini-2.0-flash-exp:free', 'deepseek/deepseek-chat-v3-0324:free']
  },
  ollama: {
    label: 'Ollama (local, no key)',
    url: 'http://localhost:11434/v1/chat/completions',
    keyUrl: 'https://ollama.com/download',
    needsKey: false,
    models: ['llama3.2', 'qwen2.5:7b', 'mistral']
  },
  custom: {
    label: 'Custom (OpenAI-compatible)',
    url: '',
    keyUrl: '',
    needsKey: false,
    needsUrl: true,
    models: []
  }
};

function aiConfig() {
  try {
    const raw = localStorage.getItem(AI_CFG_KEY);
    const cfg = raw ? JSON.parse(raw) : null;
    if (!cfg || typeof cfg !== 'object') return { provider: 'gemini', model: 'gemini-2.0-flash', key: '', baseUrl: '' };
    return {
      provider: AI_PROVIDERS[cfg.provider] ? cfg.provider : 'gemini',
      model: typeof cfg.model === 'string' ? cfg.model : '',
      key: typeof cfg.key === 'string' ? cfg.key : '',
      baseUrl: typeof cfg.baseUrl === 'string' ? cfg.baseUrl : ''
    };
  } catch (e) {
    return { provider: 'gemini', model: 'gemini-2.0-flash', key: '', baseUrl: '' };
  }
}

function aiSaveConfig(patch) {
  const cfg = Object.assign(aiConfig(), patch || {});
  try { localStorage.setItem(AI_CFG_KEY, JSON.stringify(cfg)); } catch (e) { /* quota / private mode */ }
  return cfg;
}

function aiProviderMeta(id) { return AI_PROVIDERS[id] || AI_PROVIDERS.gemini; }

function aiIsReady(cfg = aiConfig()) {
  const meta = aiProviderMeta(cfg.provider);
  if (meta.needsUrl && !String(cfg.baseUrl || '').trim()) return false;
  if (meta.needsKey && !String(cfg.key || '').trim()) return false;
  return true;
}

function aiEndpoint(cfg) {
  const meta = aiProviderMeta(cfg.provider);
  if (cfg.provider !== 'custom') return meta.url;
  const base = String(cfg.baseUrl || '').trim().replace(/\/+$/, '');
  if (!base) throw new Error('Base URL missing hai (provider settings me daalo)');
  return /\/chat\/completions$/.test(base) ? base : base + '/chat/completions';
}

async function aiRequest(messages, opts = {}) {
  const cfg = aiConfig();
  if (!aiIsReady(cfg)) throw new Error('Pehle provider settings save karo (key / URL)');
  const key = String(cfg.key || '').trim();
  const url = aiEndpoint(cfg);
  const headers = { 'Content-Type': 'application/json' };
  if (key) headers.Authorization = 'Bearer ' + key;
  if (cfg.provider === 'openrouter') {
    headers['HTTP-Referer'] = location.origin && location.origin !== 'null' ? location.origin : 'https://kanva-studio.vercel.app';
    headers['X-Title'] = 'Kanvas';
  }

  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 60000) : null;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers,
      signal: ctrl ? ctrl.signal : undefined,
      body: JSON.stringify({
        model: cfg.model || aiProviderMeta(cfg.provider).models[0] || 'default',
        messages,
        temperature: typeof opts.temperature === 'number' ? opts.temperature : 0.7,
        max_tokens: typeof opts.maxTokens === 'number' ? opts.maxTokens : 500
      })
    });

    const raw = await res.text();
    if (!res.ok) {
      let msg = raw;
      try {
        const j = JSON.parse(raw);
        const pick = x => (x && ((x.error && (x.error.message || x.error)) || x.message)) || '';
        msg = pick(j) || (Array.isArray(j) ? pick(j[0]) : '') || raw;
      } catch (e) { /* keep raw */ }
      const clean = String(msg).replace(/\s+/g, ' ').trim();
      if (res.status === 401 || res.status === 403 || /api key|invalid.*key|unauthor/i.test(clean)) {
        throw new Error('API key galat ya expired hai — dobara check karo');
      }
      if (res.status === 429) throw new Error('Free limit khatam — thodi der baad try karo (HTTP 429)');
      if (res.status === 404) throw new Error('Model/URL nahi mila (HTTP 404) — model naam check karo');
      throw new Error('HTTP ' + res.status + ': ' + clean.slice(0, 160));
    }

    let data = null;
    try { data = JSON.parse(raw); } catch (e) { throw new Error('Provider ne galat jawab bheja (JSON nahi)'); }
    const text = data && data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content
      : null;
    if (!text) throw new Error('Model se koi text nahi aaya');
    return String(text).trim();
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('Timeout — model ne 60s me jawab nahi diya');
    if (e instanceof TypeError) throw new Error('Network error — internet ya provider URL check karo');
    throw e;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/* -------------------------------------------------------------------- panel */
let aiBusy = false;
let aiLastKind = '';

function aiStatusText(cfg) {
  const meta = aiProviderMeta(cfg.provider);
  if (meta.needsUrl && !String(cfg.baseUrl || '').trim()) return 'Base URL add karo';
  if (meta.needsKey && !String(cfg.key || '').trim()) return 'API key add karo';
  return 'Ready — Test se check karo';
}

function renderAiPanel(body) {
  const cfg = aiConfig();
  const meta = aiProviderMeta(cfg.provider);
  const ready = aiIsReady(cfg);
  const models = meta.models.length ? meta.models : [];

  body.innerHTML = `
    <div class="panel-section">
      <div class="ai-status ${ready ? 'on' : ''}">
        <span class="ai-dot"></span>
        <div>
          <b>${ready ? 'AI ready' : 'AI not configured'}</b>
          <small>${esc(aiStatusText(cfg))}</small>
        </div>
      </div>
      <p class="empty-note" style="margin-top:8px">AI optional hai. Key sirf is device par save hoti hai — repo me kabhi nahi jati.</p>
    </div>

    <div class="panel-section">
      <div class="panel-label">Provider</div>
      <select id="aiProvider" class="ai-select">
        ${Object.keys(AI_PROVIDERS).map(id => `<option value="${id}" ${id === cfg.provider ? 'selected' : ''}>${esc(AI_PROVIDERS[id].label)}</option>`).join('')}
      </select>

      ${meta.needsUrl ? `
        <label class="field" style="margin-top:8px"><span>URL</span>
          <input id="aiBaseUrl" type="url" spellcheck="false" placeholder="http://localhost:1234/v1" value="${esc(cfg.baseUrl || '')}">
        </label>` : ''}

      <label class="field" style="margin-top:8px"><span>MODEL</span>
        <input id="aiModel" spellcheck="false" list="aiModelList" placeholder="${esc(models[0] || 'model name')}" value="${esc(cfg.model || '')}">
      </label>
      <datalist id="aiModelList">${models.map(m => `<option value="${esc(m)}"></option>`).join('')}</datalist>

      ${meta.needsKey ? `
        <label class="field" style="margin-top:8px"><span>KEY</span>
          <input id="aiKey" type="password" spellcheck="false" autocomplete="off" placeholder="Paste API key" value="${esc(cfg.key || '')}">
        </label>
        <div class="btn-row" style="margin-top:8px">
          <button class="mini-btn" id="aiShowKey" type="button">Show key</button>
          ${meta.keyUrl ? `<a class="mini-btn ai-link" href="${meta.keyUrl}" target="_blank" rel="noopener">Get free key</a>` : ''}
        </div>` : `
        <label class="field" style="margin-top:8px"><span>KEY</span>
          <input id="aiKey" type="password" spellcheck="false" autocomplete="off" placeholder="optional" value="${esc(cfg.key || '')}">
        </label>`}

      <div class="btn-row" style="margin-top:10px">
        <button class="mini-btn on" id="aiSave" type="button">${icon('check')} Save</button>
        <button class="mini-btn" id="aiTest" type="button">Test</button>
        <button class="mini-btn danger" id="aiClear" type="button">Clear key</button>
      </div>
      <p class="empty-note" id="aiTestMsg" style="margin-top:8px"></p>
    </div>

    <div class="panel-section">
      <div class="panel-label">AI actions</div>
      <input class="ai-input" id="aiPrompt" placeholder="Topic / idea — e.g. coffee sale 20% off" />
      <div class="ai-actions">
        <button class="ai-action" data-ai="caption" ${ready ? '' : 'disabled'}>${icon('sparkle')}<span>Caption</span></button>
        <button class="ai-action" data-ai="ideas" ${ready ? '' : 'disabled'}>${icon('wand')}<span>Design ideas</span></button>
        <button class="ai-action" data-ai="palette" ${ready ? '' : 'disabled'}>${icon('bg')}<span>Palette</span></button>
        <button class="ai-action" data-ai="rewrite" ${ready ? '' : 'disabled'}>${icon('text')}<span>Rewrite text</span></button>
      </div>
      <div class="ai-result" id="aiResult" hidden>
        <div class="ai-result-head">
          <span>Result</span>
          <button class="ai-mini" id="aiResultClose" type="button" title="Close">×</button>
        </div>
        <div class="ai-result-body" id="aiResultText"></div>
        <div class="btn-row">
          <button class="mini-btn" id="aiInsert" type="button">${icon('plus')} Insert as text</button>
          <button class="mini-btn" id="aiCopy" type="button">Copy</button>
        </div>
      </div>
      <p class="empty-note" style="margin-top:10px">Bina AI ke app poora chalta hai — ye sirf optional help hai.</p>
    </div>
  `;

  aiBindPanel(body, cfg);
}

function aiBindPanel(body, cfg) {
  const provider = body.querySelector('#aiProvider');
  const model = body.querySelector('#aiModel');
  const key = body.querySelector('#aiKey');
  const baseUrl = body.querySelector('#aiBaseUrl');

  const collect = () => ({
    provider: provider.value,
    model: model ? model.value.trim() : '',
    key: key ? key.value : '',
    baseUrl: baseUrl ? baseUrl.value.trim() : ''
  });

  provider.addEventListener('change', () => {
    const next = aiProviderMeta(provider.value);
    aiSaveConfig({ provider: provider.value, model: next.models[0] || '' });
    renderAiPanel(body);
  });

  body.querySelector('#aiSave').addEventListener('click', () => {
    aiSaveConfig(collect());
    toast('AI settings saved');
    renderAiPanel(body);
  });

  const showBtn = body.querySelector('#aiShowKey');
  if (showBtn) {
    showBtn.addEventListener('click', () => {
      const hidden = key.type === 'password';
      key.type = hidden ? 'text' : 'password';
      showBtn.textContent = hidden ? 'Hide key' : 'Show key';
    });
  }

  body.querySelector('#aiTest').addEventListener('click', async () => {
    aiSaveConfig(collect());
    const msg = body.querySelector('#aiTestMsg');
    msg.className = 'empty-note';
    msg.textContent = 'Testing…';
    try {
      const reply = await aiRequest([{ role: 'user', content: 'Reply with exactly: OK' }], { maxTokens: 8, temperature: 0 });
      msg.textContent = '✓ Connected — model ne kaha: ' + reply.slice(0, 40);
      msg.classList.add('ok');
    } catch (e) {
      msg.textContent = '✗ ' + e.message;
      msg.classList.add('bad');
    }
  });

  body.querySelector('#aiClear').addEventListener('click', () => {
    aiSaveConfig({ key: '' });
    toast('API key cleared');
    renderAiPanel(body);
  });

  body.querySelectorAll('[data-ai]').forEach(btn => {
    btn.addEventListener('click', () => aiRun(btn.dataset.ai, body));
  });

  const result = body.querySelector('#aiResult');
  body.querySelector('#aiResultClose').addEventListener('click', () => {
    result.hidden = true;
    body.querySelector('#aiResultText').innerHTML = '';
  });

  body.querySelector('#aiCopy').addEventListener('click', () => {
    const text = body.querySelector('#aiResultText').innerText || '';
    aiCopyText(text).then(ok => toast(ok ? 'Copied' : 'Copy failed'));
  });

  body.querySelector('#aiInsert').addEventListener('click', () => aiApplyResult(body));
}

/* ------------------------------------------------------------------ actions */
function aiSelectedText() {
  const objs = canvas.getActiveObjects();
  const t = objs.find(o => o.type === 'textbox' || o.type === 'i-text' || o.type === 'text');
  return t || null;
}

async function aiRun(kind, body) {
  if (aiBusy) return;
  const cfg = aiConfig();
  if (!aiIsReady(cfg)) return toast('Pehle AI settings me key/URL save karo');

  const promptInput = body.querySelector('#aiPrompt');
  const topic = (promptInput.value || '').trim();
  const docName = ($('#docName') && $('#docName').value) || 'Untitled design';
  const resultBox = body.querySelector('#aiResult');
  const resultText = body.querySelector('#aiResultText');
  const insertBtn = body.querySelector('#aiInsert');

  let messages;
  if (kind === 'rewrite') {
    const t = aiSelectedText();
    if (!t || !String(t.text || '').trim()) return toast('Pehle canvas par koi text select karo');
    messages = [
      { role: 'system', content: 'You are a careful copy editor. Return only the rewritten text, no quotes, no explanation.' },
      { role: 'user', content: `Rewrite this design text so it is clearer and more engaging, keep a similar length:\n\n${t.text}` }
    ];
  } else if (kind === 'palette') {
    messages = [
      { role: 'system', content: 'You are a colour expert. Return only 5 hex colour codes separated by commas, no other text.' },
      { role: 'user', content: `Suggest a 5-colour palette for a design about: ${topic || docName}` }
    ];
  } else if (kind === 'ideas') {
    messages = [
      { role: 'system', content: 'You are a graphic designer. Reply with exactly 3 short numbered design ideas, one line each, no intro.' },
      { role: 'user', content: `Design: ${docName} (${state.w}×${state.h} px). Topic: ${topic || 'general social media post'}` }
    ];
  } else {
    messages = [
      { role: 'system', content: 'You are a social media copywriter. Return only one short caption, max 2 lines, no hashtags unless asked.' },
      { role: 'user', content: `Write a caption for a design titled "${docName}". Topic: ${topic || docName}` }
    ];
  }

  aiBusy = true;
  aiLastKind = kind;
  body.querySelectorAll('[data-ai]').forEach(b => { b.disabled = true; });
  resultBox.hidden = false;
  insertBtn.hidden = true;
  resultText.innerHTML = '<span class="ai-thinking">Thinking…</span>';

  try {
    const text = await aiRequest(messages, { maxTokens: kind === 'ideas' ? 350 : 220 });
    resultText.textContent = text;
    if (kind === 'palette') {
      const colors = (text.match(/#[0-9a-fA-F]{6}/g) || []).slice(0, 6);
      if (colors.length) {
        const row = document.createElement('div');
        row.className = 'ai-swatches';
        colors.forEach(c => {
          const sw = document.createElement('button');
          sw.className = 'ai-swatch';
          sw.style.background = c;
          sw.title = c + ' — background banao';
          sw.addEventListener('click', () => { setBackground(c); toast('Background ' + c); });
          row.appendChild(sw);
        });
        resultText.appendChild(row);
        const hint = document.createElement('div');
        hint.className = 'ai-hint';
        hint.textContent = 'Swatch par click karo — page background ban jayega.';
        resultText.appendChild(hint);
      }
      insertBtn.hidden = true;
    } else if (kind === 'rewrite') {
      insertBtn.textContent = 'Apply to selected text';
      insertBtn.hidden = false;
    } else {
      insertBtn.textContent = 'Insert as text';
      insertBtn.hidden = false;
    }
  } catch (e) {
    resultText.textContent = '✗ ' + e.message;
    resultText.classList.add('ai-error');
  } finally {
    aiBusy = false;
    body.querySelectorAll('[data-ai]').forEach(b => { b.disabled = false; });
  }
}

function aiApplyResult(body) {
  const text = ((body.querySelector('#aiResultText') || {}).innerText || '').trim();
  if (!text) return toast('Kuch text nahi hai');

  if (aiLastKind === 'palette') return;
  if (aiLastKind === 'rewrite') {
    const t = aiSelectedText();
    if (!t) return toast('Selection chala gaya — dobara select karo');
    t.set({ text });
    canvas.requestRenderAll();
    commit();
    renderProps();
    toast('Text replaced');
    return;
  }
  aiInsertText(text);
}

function aiInsertText(text) {
  if (!text) return;
  const k = Math.min(state.w, state.h) / 1080;
  const t = new fabric.Textbox(text, {
    left: state.w / 2,
    top: state.h / 2,
    originX: 'center',
    originY: 'center',
    width: Math.min(state.w * 0.8, 900),
    fontFamily: 'Arial',
    fontSize: Math.max(20, Math.round(46 * Math.max(k, 0.55))),
    lineHeight: 1.4,
    fill: '#14172a',
    textAlign: 'left'
  });
  t.name = 'AI text';
  canvas.add(t);
  selectOnly(t);
  canvas.requestRenderAll();
  commit();
  renderProps();
  toast('AI text canvas par add ho gaya');
}

function aiCopyText(text) {
  if (!text) return Promise.resolve(false);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => aiCopyFallback(text));
  }
  return Promise.resolve(aiCopyFallback(text));
}

function aiCopyFallback(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (e) {
    return false;
  }
}

/* --------------------------------------------------------------------- init */
function aiInit() {
  if (!TABS.some(t => t.id === 'ai')) {
    const at = TABS.findIndex(t => t.id === 'anim');
    const entry = { id: 'ai', label: 'AI' };
    if (at === -1) TABS.push(entry); else TABS.splice(at, 0, entry);
  }

  const rail = $('#rail');
  if (rail && !rail.querySelector('[data-tab="ai"]')) {
    const b = document.createElement('button');
    b.className = 'rail-item';
    b.dataset.tab = 'ai';
    b.title = 'AI';
    b.innerHTML = `${icon('ai')}<span>AI</span>`;
    b.addEventListener('click', () => openTab('ai'));
    const anim = rail.querySelector('[data-tab="anim"]');
    rail.insertBefore(b, anim || null);
  }

  updateTabUI();
}

aiInit();
