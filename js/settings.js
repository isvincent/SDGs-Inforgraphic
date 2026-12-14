/* ⚙️ 顯示與操作設定：全螢幕、音效、裝置、版面、語言、字體、色系 */
(function () {
  'use strict';
  const LS_KEY = 'sdgie.settings.v1';
  const t = (k, v) => I18N.t(k, v);
  const root = document.documentElement;

  const DEFAULTS = { sound: 'on', device: 'auto', orient: 'auto', lang: 'zh-Hant', font: 'normal', theme: 'system' };

  /* 七大切換的定義（順序即畫面順序） */
  const GROUPS = [
    { key: 'fullscreen', label: 'sFullscreen', icon: '⛶', options: [['off', 'o_off'], ['on', 'o_on']] },
    { key: 'sound', label: 'sSound', icon: '🔊', options: [['on', 'o_on'], ['off', 'o_off']] },
    { key: 'device', label: 'sDevice', icon: '📱', options: [['auto', 'o_auto'], ['mobile', 'o_mobile'], ['tablet', 'o_tablet'], ['desktop', 'o_desktop']] },
    { key: 'orient', label: 'sOrient', icon: '🔄', options: [['auto', 'o_auto'], ['portrait', 'o_portrait'], ['landscape', 'o_landscape']] },
    { key: 'lang', label: 'sLang', icon: '🌐', options: [['zh-Hant', 'o_zh'], ['en', 'o_en']] },
    { key: 'font', label: 'sFont', icon: '🔠', options: [['small', 'o_small'], ['normal', 'o_normal'], ['large', 'o_large']] },
    { key: 'theme', label: 'sTheme', icon: '🎨', options: [['system', 'o_system'], ['light', 'o_light'], ['dark', 'o_dark']] }
  ];

  let state = Object.assign({}, DEFAULTS);
  try { Object.assign(state, JSON.parse(localStorage.getItem(LS_KEY) || '{}')); } catch (e) { /* ignore */ }
  const listeners = [];
  const darkMQ = window.matchMedia('(prefers-color-scheme: dark)');

  function persist() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  /* ---------- 全螢幕 ---------- */
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  const fsSupported = () => !!(root.requestFullscreen || root.webkitRequestFullscreen);
  async function setFullscreen(on) {
    if (!fsSupported()) { window.App && App.toast(t('fsUnsupported'), 'err'); syncControls(); return; }
    try {
      if (on && !fsEl()) await (root.requestFullscreen ? root.requestFullscreen() : root.webkitRequestFullscreen());
      if (!on && fsEl()) await (document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen());
    } catch (e) { window.App && App.toast(t('fsUnsupported'), 'err'); }
    syncControls();
  }
  document.addEventListener('fullscreenchange', syncControls);
  document.addEventListener('webkitfullscreenchange', syncControls);

  /* ---------- 偵測裝置與方向 ---------- */
  function detectDevice() {
    const w = window.innerWidth;
    if (w < 640) return 'mobile';
    if (w < 1100) return 'tablet';
    return 'desktop';
  }
  function detectOrient() { return window.innerWidth >= window.innerHeight ? 'landscape' : 'portrait'; }

  function computeLayout() {
    const realDevice = detectDevice();
    const device = state.device === 'auto' ? realDevice : state.device;
    const orient = state.orient === 'auto' ? detectOrient() : state.orient;
    let layout;
    if (device === 'mobile') layout = 'compact';
    else if (orient === 'portrait') layout = 'single';
    else layout = device === 'desktop' ? 'wide' : 'split';

    // 強制的裝置比實際螢幕小時，以外框模擬該裝置寬度
    let frame = '';
    const rank = { mobile: 0, tablet: 1, desktop: 2 };
    if (state.device !== 'auto' && rank[state.device] < rank[realDevice]) frame = state.device;
    else if (device === 'desktop' && orient === 'portrait' && detectOrient() === 'landscape') frame = 'desktop-portrait';

    root.dataset.device = device;
    root.dataset.orient = orient;
    root.dataset.layout = layout;
    if (frame) root.dataset.frame = frame; else delete root.dataset.frame;
    const fw = frame === 'mobile' ? '430px' : frame === 'tablet' ? (orient === 'portrait' ? '820px' : '1024px') : frame === 'desktop-portrait' ? '960px' : '100%';
    root.style.setProperty('--frame-w', fw);

    const info = document.getElementById('envInfo');
    if (info) {
      info.textContent = t('envInfo', {
        w: window.innerWidth, h: window.innerHeight,
        d: t('o_' + realDevice), o: t('o_' + detectOrient())
      });
    }
    updateAutoLabels(device, orient);
    return { device, orient, layout };
  }

  /* ---------- 色系 ---------- */
  function applyTheme() {
    const eff = state.theme === 'system' ? (darkMQ.matches ? 'dark' : 'light') : state.theme;
    root.dataset.theme = eff;
    const meta = document.getElementById('metaThemeColor');
    if (meta) meta.setAttribute('content', eff === 'dark' ? '#141B22' : '#FAF6EE');
    updateAutoLabels();
  }
  (darkMQ.addEventListener ? darkMQ.addEventListener.bind(darkMQ, 'change') : darkMQ.addListener.bind(darkMQ))(() => {
    if (state.theme === 'system') applyTheme();
  });

  function applyAll(changedKey) {
    root.dataset.font = state.font;
    window.Sound && (Sound.enabled = state.sound === 'on');
    applyTheme();
    if (!changedKey || changedKey === 'lang') {
      I18N.setLang(state.lang);
      renderControls();
    }
    computeLayout();
    listeners.forEach(fn => fn(changedKey, state));
  }

  /* ---------- 建立設定面板 UI ---------- */
  function renderControls() {
    const body = document.getElementById('settingsBody');
    if (!body) return;
    body.innerHTML = '';
    GROUPS.forEach((g, i) => {
      const fs = document.createElement('fieldset');
      fs.className = 'setting';
      fs.dataset.key = g.key;
      const lg = document.createElement('legend');
      lg.innerHTML = `<span aria-hidden="true">${g.icon}</span><span></span><span class="s-no">(${i + 1})</span><span class="s-state" id="state-${g.key}"></span>`;
      lg.children[1].textContent = t(g.label);
      fs.appendChild(lg);
      const seg = document.createElement('div');
      seg.className = 'seg';
      g.options.forEach(([val, lbl]) => {
        const lab = document.createElement('label');
        const inp = document.createElement('input');
        inp.type = 'radio'; inp.name = 'set-' + g.key; inp.value = val;
        const sp = document.createElement('span');
        sp.textContent = t(lbl);
        lab.append(inp, sp);
        seg.appendChild(lab);
      });
      fs.appendChild(seg);
      body.appendChild(fs);
    });
    syncControls();
  }

  function syncControls() {
    GROUPS.forEach(g => {
      const val = g.key === 'fullscreen' ? (fsEl() ? 'on' : 'off') : state[g.key];
      document.querySelectorAll(`input[name="set-${g.key}"]`).forEach(inp => { inp.checked = inp.value === val; });
    });
    updateAutoLabels();
  }

  function updateAutoLabels(device, orient) {
    const set = (k, txt) => { const el = document.getElementById('state-' + k); if (el) el.textContent = txt || ''; };
    device = device || root.dataset.device;
    orient = orient || root.dataset.orient;
    set('device', state.device === 'auto' && device ? t('nowAuto', { v: t('o_' + device) }) : '');
    set('orient', state.orient === 'auto' && orient ? t('nowAuto', { v: t('o_' + orient) }) : '');
    set('theme', state.theme === 'system' ? t('nowAuto', { v: t('o_' + root.dataset.theme) }) : '');
  }

  document.addEventListener('change', e => {
    const inp = e.target;
    if (!inp.name || !inp.name.startsWith('set-')) return;
    const key = inp.name.slice(4);
    if (key === 'fullscreen') { setFullscreen(inp.value === 'on'); window.Sound && Sound.play('toggle'); return; }
    state[key] = inp.value;
    persist();
    applyAll(key);
    window.Sound && Sound.play('toggle');
    // 語言切換後重建面板，把焦點放回同一組
    if (key === 'lang') {
      const again = document.querySelector(`input[name="set-lang"][value="${inp.value}"]`);
      again && again.focus();
    }
  });

  let rT;
  window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { computeLayout(); listeners.forEach(fn => fn('resize', state)); }, 120); });
  window.addEventListener('orientationchange', () => setTimeout(computeLayout, 200));

  /* ---------- 開關面板 ---------- */
  let lastFocus = null;
  function open() {
    lastFocus = document.activeElement;
    document.getElementById('settingsPanel').hidden = false;
    document.getElementById('backdrop').hidden = false;
    syncControls();
    computeLayout();
    const first = document.querySelector('#settingsBody input:checked') || document.querySelector('#settingsBody input');
    first && first.focus();
    window.Sound && Sound.play('open');
  }
  function close() {
    const panel = document.getElementById('settingsPanel');
    if (panel.hidden) return;
    panel.hidden = true;
    document.getElementById('backdrop').hidden = true;
    lastFocus && lastFocus.focus && lastFocus.focus();
    window.Sound && Sound.play('close');
  }
  function reset() {
    state = Object.assign({}, DEFAULTS);
    persist();
    if (fsEl()) setFullscreen(false);
    applyAll();
    window.App && App.toast(t('settingsReset'), 'ok');
  }

  // 對話框內的 Tab 焦點循環
  document.addEventListener('keydown', e => {
    const panel = document.getElementById('settingsPanel');
    if (!panel || panel.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = [...panel.querySelectorAll('button:not([hidden]), input:checked, [tabindex]:not([tabindex="-1"])')].filter(el => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  window.Settings = {
    get state() { return state; },
    init() {
      applyAll();
      document.getElementById('btnSettings').addEventListener('click', open);
      document.getElementById('btnSettingsClose').addEventListener('click', close);
      document.getElementById('backdrop').addEventListener('click', close);
      document.getElementById('btnSettingsReset').addEventListener('click', reset);
    },
    onChange(fn) { listeners.push(fn); },
    open, close, computeLayout
  };
})();
