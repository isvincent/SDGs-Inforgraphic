/* SDGs 資訊圖表 JSON 編輯器 — 主程式 */
(function () {
  'use strict';

  const LS_DOC = 'sdgie.doc.v1';
  const LS_META = 'sdgie.meta.v1';
  const { STYLE_PRESETS, RATIOS, RATIO_USE_EN, SDGS, DIMENSIONS } = window.PRESETS;
  const t = (k, v) => I18N.t(k, v);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clone = o => JSON.parse(JSON.stringify(o));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad2 = n => String(n).padStart(2, '0');
  const HEX_RE = /#[0-9a-fA-F]{6}\b/g;

  let doc = null;
  let meta = { fileName: 'sdg2_campus_food_waste_infographic.json', autoSync: false, syncLayout: true, tab: 'info', promptStale: false };
  let expanded = [];
  let jsonDirty = false;

  /* =========================================================
     資料工具
     ========================================================= */
  function getPath(obj, path) {
    return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
  }
  function setPath(obj, path, val) {
    const keys = path.split('.');
    let o = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      const k = keys[i];
      if (o[k] == null || typeof o[k] !== 'object') o[k] = /^\d+$/.test(keys[i + 1]) ? [] : {};
      o = o[k];
    }
    o[keys[keys.length - 1]] = val;
  }
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const str = v => (v == null ? '' : typeof v === 'string' ? v : String(v));

  /* 補齊缺少的欄位，保留所有原有（包含未知）欄位 */
  function normalize(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error(t('errNotObject'));
    d.project_info = obj(d.project_info);
    const pi = d.project_info;
    ['sdg', 'topic', 'target_audience', 'aspect_ratio'].forEach(k => { pi[k] = str(pi[k]); });
    if (!pi.aspect_ratio) pi.aspect_ratio = '9:16 直式版面 (Vertical)';
    pi.learning_dimensions = Array.isArray(pi.learning_dimensions) ? pi.learning_dimensions.map(str)
      : (typeof pi.learning_dimensions === 'string' ? pi.learning_dimensions.split(/[、,，\n]/).map(s => s.trim()).filter(Boolean) : []);

    d.drawing_style = obj(d.drawing_style);
    const ds = d.drawing_style;
    ds.visual_style = str(ds.visual_style);
    ds.color_palette = obj(ds.color_palette);
    ['primary', 'secondary', 'accent', 'background'].forEach(k => { ds.color_palette[k] = str(ds.color_palette[k]); });
    ds.typography_and_layout = obj(ds.typography_and_layout);
    ['layout_structure', 'typography'].forEach(k => { ds.typography_and_layout[k] = str(ds.typography_and_layout[k]); });

    d.infographic_8_storyboards_description = obj(d.infographic_8_storyboards_description);
    const ib = d.infographic_8_storyboards_description;
    ib.header = obj(ib.header);
    ['title', 'subtitle', 'visual_elements'].forEach(k => { ib.header[k] = str(ib.header[k]); });
    ib.storyboards = Array.isArray(ib.storyboards) ? ib.storyboards : [];
    ib.storyboards = ib.storyboards.map((p, i) => {
      p = obj(p);
      ['panel_number', 'dimension', 'tag', 'title', 'key_message', 'visual_description'].forEach(k => { p[k] = str(p[k]); });
      if (!p.panel_number) p.panel_number = pad2(i + 1);
      return p;
    });
    ib.footer = obj(ib.footer);
    ['text', 'visual_elements'].forEach(k => { ib.footer[k] = str(ib.footer[k]); });

    d.complete_image_generation_prompt = obj(d.complete_image_generation_prompt);
    const cp = d.complete_image_generation_prompt;
    ['traditional_chinese_prompt', 'english_prompt'].forEach(k => { cp[k] = str(cp[k]); });
    return d;
  }

  function presetText(p) { return `${p.zh}（${p.en}）：${p.descZh}`; }

  function blankDoc() {
    const p = STYLE_PRESETS[0];
    const dims = ['認知 (Cognition)', '認知 (Cognition)', '認知 (Cognition)', '認知 (Cognition)', '信念 (Belief)', '行動 (Action)', '行動 (Action)', '信念與行動 (Belief & Action)'];
    const d = {
      project_info: {
        sdg: '', topic: '', target_audience: '高中學生 (High School Students)',
        aspect_ratio: '9:16 直式版面 (Vertical)',
        learning_dimensions: ['認知 (Cognition)', '信念 (Belief)', '行動 (Action)']
      },
      drawing_style: {
        style_preset: p.id,
        visual_style: presetText(p),
        color_palette: { primary: '#DDA63A', secondary: '#2E6F40', accent: '#E07A5F', background: '#FAF6EE' },
        typography_and_layout: {
          layout_structure: '',
          typography: '繁體中文無襯線粗黑體用於標題與分鏡編號，中等粗細黑體用於內文與圖表標籤，字距適中、層級分明、不擁擠、無亂碼。'
        }
      },
      infographic_8_storyboards_description: {
        header: { title: '', subtitle: '', visual_elements: '' },
        storyboards: dims.map((dim, i) => ({ panel_number: pad2(i + 1), dimension: dim, tag: '', title: '', key_message: '', visual_description: '' })),
        footer: { text: '', visual_elements: '' }
      },
      complete_image_generation_prompt: { traditional_chinese_prompt: '', english_prompt: '' }
    };
    d.drawing_style.typography_and_layout.layout_structure = buildLayoutText(d, 9, 16);
    return d;
  }

  /* =========================================================
     比例與版面
     ========================================================= */
  function getRatio(d = doc) {
    const m = /(\d+(?:\.\d+)?)\s*[:：]\s*(\d+(?:\.\d+)?)/.exec(d.project_info.aspect_ratio || '');
    if (!m) return { w: 9, h: 16 };
    return { w: +m[1] || 9, h: +m[2] || 16 };
  }
  const orientOf = (w, h) => (w > h ? 'landscape' : w < h ? 'portrait' : 'square');

  function layoutInfo(n, w, h) {
    const o = orientOf(w, h);
    if (o === 'square' && n === 8) return { o, cols: 3, rows: 3, ring: true };
    let cols = o === 'portrait' ? 2 : o === 'landscape' ? 4 : 3;
    if (n > 0 && n < cols) cols = n;
    return { o, cols, rows: Math.max(1, Math.ceil(n / cols)), ring: false };
  }

  function buildLayoutText(d, w, h) {
    const n = d.infographic_8_storyboards_description.storyboards.length;
    const last = pad2(n || 1);
    const li = layoutInfo(n, w, h);
    const r = `${w}:${h}`;
    if (li.ring) {
      return `${r} 正方形版面，頂部為大標題橫幅 (Header)，中間主體採 3 × 3 九宮格：中央格放置 SDG 主題核心圖示，周圍 8 格依由左至右、由上而下的順序排列 01 至 08 分鏡，以清晰的導引箭頭串聯閱讀動線，底部為結尾標語橫幅 (Footer)。`;
    }
    const kind = li.o === 'portrait' ? '直式長圖' : li.o === 'landscape' ? '橫式寬幅' : '正方形版面';
    const flow = li.o === 'landscape' ? '由左至右、再折返的 Z 字形導引箭頭' : '清晰溫和的 S 型導引箭頭';
    return `${r} ${kind}，頂部為大標題橫幅 (Header)，中間主體採 ${li.cols} 欄 × ${li.rows} 列共 ${n} 個圓角卡片分鏡，以${flow}串聯 01 至 ${last} 的閱讀順序，底部為結尾標語橫幅 (Footer)。`;
  }

  function ratioText(w, h) {
    const o = orientOf(w, h);
    const zh = { portrait: '直式版面', landscape: '橫式版面', square: '正方形版面' }[o];
    const en = { portrait: 'Vertical', landscape: 'Horizontal', square: 'Square' }[o];
    return `${w}:${h} ${zh} (${en})`;
  }

  function setRatio(w, h) {
    doc.project_info.aspect_ratio = ratioText(w, h);
    if (meta.syncLayout) {
      doc.drawing_style.typography_and_layout.layout_structure = buildLayoutText(doc, w, h);
    }
    fillInputs();
    renderRatio();
    changed();
    toast(t('ratioSet', { r: `${w}:${h}` }));
  }

  /* =========================================================
     風格
     ========================================================= */
  function detectPreset() {
    const ds = doc.drawing_style;
    const vs = (ds.visual_style || '').toLowerCase();
    const byId = STYLE_PRESETS.find(p => p.id === ds.style_preset);
    if (byId && (vs.includes(byId.zh.toLowerCase()) || vs.includes(byId.en.toLowerCase()))) return byId;
    return STYLE_PRESETS.find(p => vs.includes(p.zh.toLowerCase()) || vs.includes(p.en.toLowerCase())) ||
      (/扁平|flat vector/.test(vs) ? STYLE_PRESETS[0] : null);
  }

  function applyPreset(id) {
    const p = STYLE_PRESETS.find(x => x.id === id);
    if (!p) return;
    doc.drawing_style.style_preset = p.id;
    doc.drawing_style.visual_style = presetText(p);
    fillInputs();
    renderStyles();
    changed();
    toast(t('styleSet', { s: I18N.lang === 'en' ? p.en : p.zh }));
  }

  /* =========================================================
     提示詞產生
     ========================================================= */
  const endDot = s => (s = (s || '').trim(), !s ? '' : /[。．.!！？?」』）)]$/.test(s) ? s : s + '。');
  const hexesOf = s => (String(s || '').match(HEX_RE) || []).map(h => h.toUpperCase());

  function buildZh() {
    const pi = doc.project_info, ds = doc.drawing_style, cp = ds.color_palette, tl = ds.typography_and_layout;
    const ib = doc.infographic_8_storyboards_description, hd = ib.header, ft = ib.footer, sb = ib.storyboards;
    const { w, h } = getRatio();
    const oz = { portrait: '直式', landscape: '橫式', square: '正方形' }[orientOf(w, h)];
    const L = [];
    let first = `請生成一張 ${w}:${h} ${oz}比例、高解析度的繁體中文教育資訊圖表（Infographic）`;
    const theme = [pi.sdg, pi.topic].filter(Boolean).join('：');
    if (theme) first += `，主題為聯合國永續發展目標「${theme}」`;
    if (pi.target_audience) first += `，受眾為${pi.target_audience}`;
    if (pi.learning_dimensions.length) first += `，引導讀者從${pi.learning_dimensions.join('、')}等面向理解議題`;
    L.push(first + '。');
    if (ds.visual_style) L.push(`【繪圖風格】${endDot(ds.visual_style)}`);
    const pal = [['主色', cp.primary], ['輔色', cp.secondary], ['強調色', cp.accent], ['背景', cp.background]].filter(x => x[1]);
    if (pal.length) L.push('【配色】' + pal.map(([k, v]) => `${k}：${v.trim().replace(/。$/, '')}`).join('；') + '。');
    if (tl.layout_structure) L.push(`【版面結構】${endDot(tl.layout_structure)}`);
    if (tl.typography) L.push(`【字體排版】${endDot(tl.typography)}`);
    const head = [];
    if (hd.title) head.push(`大標題「${hd.title}」`);
    if (hd.subtitle) head.push(`副標題「${hd.subtitle}」`);
    if (head.length || hd.visual_elements) L.push(`【頁首】${head.length ? head.join('，') + '。' : ''}${endDot(hd.visual_elements)}`);
    if (sb.length) {
      L.push(`【主體分鏡】共 ${sb.length} 個分鏡，依 01 至 ${pad2(sb.length)} 的順序以導引箭頭串聯：`);
      sb.forEach((p, i) => {
        const label = [p.tag, p.title].filter(Boolean).join('｜') + (p.dimension ? `｜${p.dimension}` : '');
        let line = `- 分鏡 ${p.panel_number || pad2(i + 1)}${label ? `（${label}）` : ''}：${endDot(p.visual_description)}`;
        if (p.key_message) line += `核心訊息：「${p.key_message.trim()}」`;
        L.push(line);
      });
    }
    if (ft.text || ft.visual_elements) L.push(`【頁尾】${ft.text ? `文字「${ft.text}」。` : ''}${endDot(ft.visual_elements)}`);
    L.push('所有繁體中文字體清晰銳利、排版整齊、層級分明、留白舒適，無錯字與亂碼。');
    return L.join('\n');
  }

  function buildEn() {
    const pi = doc.project_info, ds = doc.drawing_style, cp = ds.color_palette;
    const ib = doc.infographic_8_storyboards_description, hd = ib.header, ft = ib.footer, sb = ib.storyboards;
    const { w, h } = getRatio();
    const o = orientOf(w, h);
    const oe = { portrait: 'vertical', landscape: 'horizontal', square: 'square' }[o];
    const n = sb.length;
    const li = layoutInfo(n, w, h);
    const preset = detectPreset();
    const L = [];
    let first = `A high-resolution ${w}:${h} ${oe} educational infographic in Traditional Chinese about UN ${pi.sdg || 'Sustainable Development Goals'}`;
    if (pi.topic) first += `, focusing on "${pi.topic}"`;
    if (pi.target_audience) first += `, for ${pi.target_audience}`;
    L.push(first + '.');
    if (pi.learning_dimensions.length) L.push(`It guides readers through ${pi.learning_dimensions.join(', ')}.`);
    L.push(`Art style: ${preset ? `${preset.en} — ${preset.descEn}` : (ds.visual_style || 'clean modern infographic illustration')}.`);
    const pal = [['primary', cp.primary], ['secondary', cp.secondary], ['accent', cp.accent], ['background', cp.background]]
      .map(([k, v]) => [k, hexesOf(v)]).filter(x => x[1].length);
    if (pal.length) L.push('Color palette: ' + pal.map(([k, v]) => `${k} ${v.join(' / ')}`).join(', ') + '.');
    const grid = li.ring
      ? `a 3x3 grid with a central SDG core emblem surrounded by ${n} rounded cards`
      : `${n} rounded cards arranged in a ${li.cols}-column by ${li.rows}-row grid`;
    let lay = `Layout: a top header banner${hd.title ? ` with the bold title "${hd.title}"` : ''}${hd.subtitle ? ` and subtitle "${hd.subtitle}"` : ''}`;
    if (n) lay += `; a main body of ${grid}, connected sequentially from 01 to ${pad2(n)} by ${o === 'landscape' ? 'Z-pattern' : 'S-curve'} directional arrows`;
    lay += `; a bottom footer banner${ft.text ? ` with centered text "${ft.text}"` : ''}.`;
    L.push(lay);
    if (n) {
      L.push('Panels:');
      sb.forEach((p, i) => {
        const head = [p.tag, p.title ? `"${p.title}"` : ''].filter(Boolean).join(' | ');
        L.push(`[${p.panel_number || pad2(i + 1)}] ${head}${p.visual_description ? ' — ' + p.visual_description.trim() : ''}`);
      });
    }
    L.push(`Crisp, legible Traditional Chinese sans-serif typography, clear visual hierarchy, balanced whitespace, publication-grade infographic design, no gibberish text. --ar ${w}:${h}`);
    return L.join('\n');
  }

  function regenPrompts(announce) {
    doc.complete_image_generation_prompt.traditional_chinese_prompt = buildZh();
    doc.complete_image_generation_prompt.english_prompt = buildEn();
    meta.promptStale = false;
    $$('[data-prompt]').forEach(el => { if (el !== document.activeElement) el.value = getPath(doc, el.dataset.path); });
    updateCounters();
    updateStale();
    if (announce) { toast(t('regenDone'), 'ok'); Sound.play('success'); scheduleSave(); refreshJsonIfVisible(); }
  }

  /* =========================================================
     繪製
     ========================================================= */
  function fillInputs(scope = document) {
    $$('[data-path]', scope).forEach(el => {
      if (el === document.activeElement) return;
      const v = getPath(doc, el.dataset.path);
      el.value = el.dataset.type === 'lines' ? (Array.isArray(v) ? v.join('\n') : str(v)) : str(v);
    });
    syncSwatches();
    updateCounters();
  }

  function renderStyles() {
    const grid = $('#styleGrid');
    const cur = detectPreset();
    const en = I18N.lang === 'en';
    const cards = STYLE_PRESETS.map((p, i) => `
      <button type="button" class="style-card" role="radio" aria-checked="${cur && cur.id === p.id}" data-style="${p.id}" tabindex="${(cur ? cur.id === p.id : i === 0) ? 0 : -1}">
        <span class="style-thumb" style="background:${p.thumb}"><span aria-hidden="true">${p.emoji}</span></span>
        <span class="style-name">${i + 1}. ${esc(en ? p.en : p.zh)}</span>
        <span class="style-en">${esc(en ? p.zh : p.en)}</span>
      </button>`).join('');
    const custom = `
      <div class="style-card custom" role="radio" aria-checked="${!cur}" aria-disabled="true" tabindex="-1" title="${esc(t('customStyle'))}">
        <span class="style-thumb"><span aria-hidden="true">✍️</span></span>
        <span class="style-name">${esc(t('customStyle'))}</span>
        <span class="style-en">${esc(en ? '' : t('customStyleEn'))}</span>
      </div>`;
    grid.innerHTML = cards + custom;
  }

  function renderRatio() {
    const { w, h } = getRatio();
    const en = I18N.lang === 'en';
    const items = RATIOS.slice();
    const isPreset = items.some(r => r.w === w && r.h === h);
    if (!isPreset) items.push({ w, h, use: t('customRatio'), custom: true });
    $('#ratioGrid').innerHTML = items.map((r, i) => {
      const sel = r.w === w && r.h === h;
      const k = 56 / Math.max(r.w, r.h);
      const o = orientOf(r.w, r.h);
      const use = r.custom ? t('customRatio') : (en ? RATIO_USE_EN[i] : r.use);
      return `<button type="button" class="ratio-card" role="radio" aria-checked="${sel}" tabindex="${sel ? 0 : -1}" data-w="${r.w}" data-h="${r.h}">
        <span class="ratio-shape" style="width:${Math.round(r.w * k)}px;height:${Math.round(r.h * k)}px"></span>
        <span class="ratio-label">${r.w}:${r.h}</span>
        <span class="ratio-sub">${esc(t(o))}・${esc(use)}</span>
      </button>`;
    }).join('');
    $('#ratioW').value = w; $('#ratioH').value = h;
    $('#ratioPill').textContent = `${w}:${h}`;
  }

  function dimClass(s) {
    s = (s || '').toLowerCase();
    const c = /認知|cognition/.test(s), b = /信念|belief/.test(s), a = /行動|action/.test(s);
    if (c + b + a > 1) return 'mix';
    return c ? 'cog' : b ? 'belief' : a ? 'act' : '';
  }

  function panelHTML(p, i, n) {
    const open = !!expanded[i];
    const id = `pbody-${i}`;
    const P = `infographic_8_storyboards_description.storyboards.${i}`;
    return `
    <article class="panel-card" data-index="${i}" data-dim="${dimClass(p.dimension)}">
      <header class="panel-head">
        <button type="button" class="panel-toggle" data-act="toggle" aria-expanded="${open}" aria-controls="${id}">
          <span class="num-badge">${esc(p.panel_number || pad2(i + 1))}</span>
          <span class="panel-head-text">
            <span class="chip-row">${p.dimension ? `<span class="chip">${esc(p.dimension)}</span>` : ''}${p.tag ? `<span class="chip tag">${esc(p.tag)}</span>` : ''}</span>
            <strong class="ph-title">${esc(p.title || t('untitled'))}</strong>
          </span>
          <span class="chev" aria-hidden="true">▾</span>
        </button>
        <div class="panel-tools">
          <button type="button" class="btn move" data-act="up" title="${esc(t('moveUp'))}" aria-label="${esc(t('moveUp'))}" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="btn move" data-act="down" title="${esc(t('moveDown'))}" aria-label="${esc(t('moveDown'))}" ${i === n - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" class="btn" data-act="dup" title="${esc(t('duplicate'))}" aria-label="${esc(t('duplicate'))}">⧉</button>
          <button type="button" class="btn" data-act="del" title="${esc(t('remove'))}" aria-label="${esc(t('remove'))}">🗑</button>
        </div>
      </header>
      <div class="panel-body" id="${id}" ${open ? '' : 'hidden'}>
        <div class="field-grid three">
          <label class="field"><span class="field-label">${esc(t('fPanelNo'))}</span><input type="text" data-path="${P}.panel_number"></label>
          <label class="field"><span class="field-label">${esc(t('fDimension'))}</span><input type="text" data-path="${P}.dimension" list="dimList" autocomplete="off"></label>
          <label class="field"><span class="field-label">${esc(t('fTag'))}</span><input type="text" data-path="${P}.tag"></label>
        </div>
        <label class="field"><span class="field-label">${esc(t('fPanelTitle'))}</span><input type="text" data-path="${P}.title"></label>
        <label class="field"><span class="field-label">${esc(t('fKeyMessage'))}</span><textarea rows="3" data-path="${P}.key_message"></textarea></label>
        <label class="field"><span class="field-label">${esc(t('fVisualDesc'))}</span><textarea rows="5" data-path="${P}.visual_description"></textarea></label>
      </div>
    </article>`;
  }

  function renderPanels() {
    const sb = doc.infographic_8_storyboards_description.storyboards;
    const list = $('#panelList');
    list.innerHTML = sb.map((p, i) => panelHTML(p, i, sb.length)).join('');
    fillInputs(list);
    const c = $('#panelCount');
    c.textContent = sb.length === 8 ? t('panelCount', { n: sb.length }) : t('panelCountWarn', { n: sb.length });
    c.classList.toggle('warn', sb.length !== 8);
  }

  function updatePanelHead(i) {
    const p = doc.infographic_8_storyboards_description.storyboards[i];
    const card = $(`.panel-card[data-index="${i}"]`);
    if (!p || !card) return;
    card.dataset.dim = dimClass(p.dimension);
    $('.num-badge', card).textContent = p.panel_number || pad2(i + 1);
    $('.ph-title', card).textContent = p.title || t('untitled');
    $('.chip-row', card).innerHTML = (p.dimension ? `<span class="chip">${esc(p.dimension)}</span>` : '') + (p.tag ? `<span class="chip tag">${esc(p.tag)}</span>` : '');
  }

  const DIM_COLORS = { cog: '#2F6C9E', belief: '#C4573C', act: '#2E6F40', mix: '#8A5FA8' };
  function renderPreview() {
    const cv = $('#previewCanvas');
    const { w, h } = getRatio();
    const ib = doc.infographic_8_storyboards_description;
    const sb = ib.storyboards;
    const cp = doc.drawing_style.color_palette;
    const first = s => hexesOf(s)[0];
    const li = layoutInfo(sb.length, w, h);
    cv.style.setProperty('--pv-primary', first(cp.primary) || '#DDA63A');
    cv.style.setProperty('--pv-secondary', first(cp.secondary) || '#2E6F40');
    cv.style.setProperty('--pv-accent', first(cp.accent) || '#E07A5F');
    cv.style.setProperty('--pv-bg', first(cp.background) || '#FAF6EE');
    const secHexes = hexesOf(cp.secondary);
    cv.style.setProperty('--pv-ink', secHexes[2] || '#2B3A4A');
    cv.style.aspectRatio = `${w} / ${h}`;
    cv.style.width = `min(100%, calc(var(--pv-max-h, 74dvh) * ${w / h}))`;
    cv.classList.toggle('landscape', li.o === 'landscape');

    const cell = (p, i) => {
      const c = DIM_COLORS[dimClass(p.dimension)] || 'var(--pv-secondary)';
      return `<div class="pv-cell" style="--cell-c:${c}">
        <div class="pv-cell-top"><span class="pv-num">${esc(p.panel_number || pad2(i + 1))}</span>${p.tag ? `<span class="pv-tag">${esc(p.tag)}</span>` : ''}</div>
        <div class="pv-ctitle">${esc(p.title || '…')}</div>
        <div class="pv-art"></div>
      </div>`;
    };
    let cells = sb.map(cell);
    if (li.ring) {
      const sdgNo = (/SDG\s*(\d+)/i.exec(doc.project_info.sdg) || [])[1] || '';
      cells.splice(4, 0, `<div class="pv-core">SDG ${esc(sdgNo)}<br>${esc((doc.project_info.topic || '').replace(/\s*\(.*\)$/, ''))}</div>`);
    }
    const sdgNo = (/SDG\s*(\d+)/i.exec(doc.project_info.sdg) || [])[1] || '★';
    cv.innerHTML = `
      <div class="pv-header">
        <div class="pv-badge">${esc(sdgNo)}</div>
        <div><div class="pv-title">${esc(ib.header.title || t('blankTitle'))}</div>${ib.header.subtitle ? `<div class="pv-sub">${esc(ib.header.subtitle)}</div>` : ''}</div>
      </div>
      <div class="pv-grid" style="grid-template-columns:repeat(${li.cols},minmax(0,1fr));grid-template-rows:repeat(${li.rows},minmax(0,1fr))">${cells.join('')}</div>
      ${ib.footer.text ? `<div class="pv-footer">${esc(ib.footer.text)}</div>` : ''}`;
  }

  function syncSwatches() {
    $$('[data-hex-for]').forEach(inp => {
      const hx = hexesOf(doc.drawing_style.color_palette[inp.dataset.hexFor])[0];
      inp.value = (hx || '#CCCCCC').toLowerCase();
    });
  }

  function updateCounters() {
    const cp = doc.complete_image_generation_prompt;
    $('#zhCount').textContent = t('chars', { n: [...cp.traditional_chinese_prompt].length });
    $('#enCount').textContent = t('chars', { n: [...cp.english_prompt].length });
  }

  function updateSummary() {
    const pi = doc.project_info;
    const s = [pi.sdg, pi.topic].filter(Boolean).join('｜');
    $('#docSummary').textContent = s ? `${s}・${getRatio().w}:${getRatio().h}` : meta.fileName;
  }

  function updateStale() {
    const tab = $('#tab-prompt');
    tab.classList.toggle('stale', !!meta.promptStale);
    tab.querySelector('.ni').textContent = meta.promptStale ? '⚠️' : '✨';
  }

  function fillLists() {
    $('#sdgList').innerHTML = SDGS.map(s => `<option value="${esc(s)}">`).join('');
    $('#dimList').innerHTML = DIMENSIONS.map(s => `<option value="${esc(s)}">`).join('');
  }

  function renderAll() {
    fillInputs();
    renderStyles();
    renderRatio();
    renderPanels();
    renderPreview();
    updateSummary();
    updateStale();
    $('#autoSync').checked = meta.autoSync;
    $('#syncLayout').checked = meta.syncLayout;
    $('#fileName').value = meta.fileName;
    jsonDirty = false;
    refreshJsonIfVisible(true);
  }

  /* =========================================================
     變更、儲存
     ========================================================= */
  let saveT, pvRaf;
  function scheduleSave() {
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      try {
        localStorage.setItem(LS_DOC, JSON.stringify(doc));
        localStorage.setItem(LS_META, JSON.stringify(meta));
      } catch (e) { /* 空間不足時略過 */ }
    }, 350);
  }
  function schedulePreview() {
    cancelAnimationFrame(pvRaf);
    pvRaf = requestAnimationFrame(renderPreview);
  }

  function changed(opts = {}) {
    if (!opts.fromPrompt) {
      if (meta.autoSync) regenPrompts(false);
      else if (!meta.promptStale) { meta.promptStale = true; updateStale(); }
    }
    scheduleSave();
    schedulePreview();
    updateSummary();
    refreshJsonIfVisible();
  }

  function refreshJsonIfVisible(force) {
    if (!force && meta.tab !== 'json') return;
    if (jsonDirty && !force) return;
    const ta = $('#jsonText');
    if (ta === document.activeElement && !force) return;
    ta.value = JSON.stringify(doc, null, 2);
    ta.classList.remove('invalid');
    $('#jsonStatus').textContent = t('jsonValid');
  }

  function loadDoc(d, opts = {}) {
    doc = normalize(d);
    const sb = doc.infographic_8_storyboards_description.storyboards;
    expanded = sb.map((_, i) => i === 0);
    const cp = doc.complete_image_generation_prompt;
    meta.autoSync = opts.autoSync != null ? opts.autoSync : !(cp.traditional_chinese_prompt || cp.english_prompt);
    meta.promptStale = false;
    if (opts.fileName) meta.fileName = opts.fileName;
    if (meta.autoSync) regenPrompts(false);
    renderAll();
    scheduleSave();
  }

  function fileNameSafe() {
    let n = ($('#fileName').value || meta.fileName || 'infographic.json').trim().replace(/[\\/:*?"<>|]+/g, '_');
    if (!/\.json$/i.test(n)) n += '.json';
    return n;
  }

  async function saveJson() {
    const text = JSON.stringify(doc, null, 2) + '\n';
    const name = fileNameSafe();
    meta.fileName = name;
    $('#fileName').value = name;
    if (window.showSaveFilePicker && window.self === window.top) {
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: name,
          types: [{ description: 'JSON', accept: { 'application/json': ['.json'] } }]
        });
        const wr = await handle.createWritable();
        await wr.write(text);
        await wr.close();
        meta.fileName = handle.name;
        $('#fileName').value = handle.name;
        scheduleSave();
        toast(t('saved', { f: handle.name }), 'ok');
        Sound.play('success');
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
        /* 其他錯誤：改用一般下載 */
      }
    }
    const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    scheduleSave();
    toast(t('saved', { f: name }), 'ok');
    Sound.play('success');
  }

  function readFile(file) {
    if (!file) return;
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const text = String(fr.result).replace(/^﻿/, '');
        loadDoc(JSON.parse(text), { fileName: file.name });
        toast(t('loaded', { f: file.name }), 'ok');
        Sound.play('success');
      } catch (e) {
        toast(t('parseError', { e: e.message }), 'err');
        Sound.play('error');
      }
    };
    fr.readAsText(file, 'utf-8');
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      if (!ok) { toast(t('copyFail'), 'err'); Sound.play('error'); return; }
    }
    toast(t('copied'), 'ok');
    Sound.play('success');
  }

  /* =========================================================
     Toast
     ========================================================= */
  function toast(msg, kind) {
    const box = $('#toasts');
    const el = document.createElement('div');
    el.className = 'toast' + (kind ? ' ' + kind : '');
    el.textContent = msg;
    box.appendChild(el);
    while (box.children.length > 3) box.firstElementChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 2600);
  }

  /* =========================================================
     分頁
     ========================================================= */
  function showTab(name, focus) {
    meta.tab = name;
    $$('.nav-item').forEach(b => {
      const on = b.dataset.tab === name;
      b.setAttribute('aria-selected', on);
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    $$('.pane').forEach(p => { p.hidden = p.id !== 'pane-' + name; });
    if (name === 'json') refreshJsonIfVisible(!jsonDirty);
    const layout = document.documentElement.dataset.layout;
    if (layout === 'compact' || layout === 'single') window.scrollTo({ top: 0 });
    const active = $(`.nav-item[data-tab="${name}"]`);
    active && active.scrollIntoView && active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    scheduleSave();
  }

  /* =========================================================
     事件
     ========================================================= */
  function bindEvents() {
    // 一般欄位輸入
    document.addEventListener('input', e => {
      const el = e.target;
      if (el.matches('[data-hex-for]')) {
        const role = el.dataset.hexFor;
        const cur = doc.drawing_style.color_palette[role] || '';
        const hex = el.value.toUpperCase();
        doc.drawing_style.color_palette[role] = /#[0-9a-fA-F]{6}\b/.test(cur) ? cur.replace(/#[0-9a-fA-F]{6}\b/, hex) : (cur ? `${hex} ${cur}` : hex);
        const ta = $(`[data-path="drawing_style.color_palette.${role}"]`);
        ta && (ta.value = doc.drawing_style.color_palette[role]);
        changed();
        return;
      }
      if (!el.matches('[data-path]')) return;
      const path = el.dataset.path;
      const val = el.dataset.type === 'lines' ? el.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean) : el.value;
      setPath(doc, path, val);

      if (el.dataset.prompt) {
        if (meta.autoSync) {
          meta.autoSync = false;
          $('#autoSync').checked = false;
          toast(t('autoSyncOff'));
        }
        updateCounters();
        changed({ fromPrompt: true });
        return;
      }
      if (path === 'drawing_style.visual_style') {
        const p = detectPreset();
        if (p) doc.drawing_style.style_preset = p.id; else delete doc.drawing_style.style_preset;
        renderStyles();
      }
      if (path.startsWith('drawing_style.color_palette.')) syncSwatches();
      const m = /storyboards\.(\d+)\./.exec(path);
      if (m) updatePanelHead(+m[1]);
      changed();
    });

    // 分頁
    const navList = $('.nav-list');
    navList.addEventListener('click', e => {
      const b = e.target.closest('.nav-item');
      if (b) { showTab(b.dataset.tab); closePreview(); }
    });
    navList.addEventListener('keydown', e => {
      const items = $$('.nav-item');
      const i = items.indexOf(document.activeElement);
      if (i < 0) return;
      let j = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = (i + 1) % items.length;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = (i - 1 + items.length) % items.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = items.length - 1;
      if (j != null) { e.preventDefault(); showTab(items[j].dataset.tab, true); }
    });

    // 風格卡片
    const styleGrid = $('#styleGrid');
    styleGrid.addEventListener('click', e => {
      const c = e.target.closest('[data-style]');
      if (c) applyPreset(c.dataset.style);
    });
    radioKeys(styleGrid, '[data-style]', el => applyPreset(el.dataset.style));

    // 比例
    const ratioGrid = $('#ratioGrid');
    ratioGrid.addEventListener('click', e => {
      const c = e.target.closest('[data-w]');
      if (c) setRatio(+c.dataset.w, +c.dataset.h);
    });
    radioKeys(ratioGrid, '[data-w]', el => setRatio(+el.dataset.w, +el.dataset.h));
    $('#btnCustomRatio').addEventListener('click', () => {
      const w = parseInt($('#ratioW').value, 10), h = parseInt($('#ratioH').value, 10);
      if (!(w >= 1 && w <= 99 && h >= 1 && h <= 99)) { toast(t('badRatio'), 'err'); Sound.play('error'); return; }
      setRatio(w, h);
    });
    $('#syncLayout').addEventListener('change', e => { meta.syncLayout = e.target.checked; scheduleSave(); });

    // 分鏡
    $('#panelList').addEventListener('click', e => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const card = btn.closest('.panel-card');
      const i = +card.dataset.index;
      const sb = doc.infographic_8_storyboards_description.storyboards;
      const act = btn.dataset.act;
      if (act === 'toggle') {
        expanded[i] = !expanded[i];
        btn.setAttribute('aria-expanded', expanded[i]);
        $('.panel-body', card).hidden = !expanded[i];
        return;
      }
      if (act === 'up' || act === 'down') {
        const j = act === 'up' ? i - 1 : i + 1;
        if (j < 0 || j >= sb.length) return;
        [sb[i], sb[j]] = [sb[j], sb[i]];
        [expanded[i], expanded[j]] = [expanded[j], expanded[i]];
        renderPanels();
        const moved = $(`.panel-card[data-index="${j}"]`);
        moved.classList.add('flash');
        const nb = $(`[data-act="${act}"]`, moved);
        (nb && !nb.disabled ? nb : $('[data-act="toggle"]', moved)).focus();
      } else if (act === 'dup') {
        const copy = clone(sb[i]);
        sb.splice(i + 1, 0, copy);
        expanded.splice(i + 1, 0, true);
        renderPanels();
        $(`.panel-card[data-index="${i + 1}"]`).classList.add('flash');
        toast(t('panelAdded'));
      } else if (act === 'del') {
        const p = sb[i];
        if (!confirm(t('confirmRemove', { n: p.panel_number || pad2(i + 1), t: p.title || t('untitled') }))) return;
        sb.splice(i, 1);
        expanded.splice(i, 1);
        renderPanels();
        toast(t('panelRemoved'));
        Sound.play('remove');
      }
      changed();
    });
    $('#btnExpandAll').addEventListener('click', () => { expanded = expanded.map(() => true); renderPanels(); });
    $('#btnCollapseAll').addEventListener('click', () => { expanded = expanded.map(() => false); renderPanels(); });
    $('#btnRenumber').addEventListener('click', () => {
      doc.infographic_8_storyboards_description.storyboards.forEach((p, i) => { p.panel_number = pad2(i + 1); });
      renderPanels(); changed(); toast(t('renumbered'));
    });
    $('#btnAddPanel').addEventListener('click', () => {
      const sb = doc.infographic_8_storyboards_description.storyboards;
      sb.push({ panel_number: pad2(sb.length + 1), dimension: '', tag: '', title: '', key_message: '', visual_description: '' });
      expanded.push(true);
      renderPanels();
      changed();
      const card = $(`.panel-card[data-index="${sb.length - 1}"]`);
      card.classList.add('flash');
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const ti = $('[data-path$=".title"]', card);
      ti && setTimeout(() => ti.focus({ preventScroll: true }), 300);
      toast(t('panelAdded'));
    });

    // 提示詞
    $('#autoSync').addEventListener('change', e => {
      meta.autoSync = e.target.checked;
      if (meta.autoSync) regenPrompts(true);
      scheduleSave();
    });
    $('#btnRegen').addEventListener('click', () => regenPrompts(true));
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-copy]');
      if (b) copyText(getPath(doc, b.dataset.copy) || '');
    });

    // 檔案
    const fi = $('#fileInput');
    const openFile = () => { fi.value = ''; fi.click(); };
    $('#btnOpen').addEventListener('click', openFile);
    $('#btnOpen2').addEventListener('click', openFile);
    fi.addEventListener('change', () => readFile(fi.files[0]));
    $('#btnSave').addEventListener('click', saveJson);
    $('#btnSave2').addEventListener('click', saveJson);
    $('#fileName').addEventListener('change', () => { meta.fileName = fileNameSafe(); $('#fileName').value = meta.fileName; updateSummary(); scheduleSave(); });
    $('#btnReset').addEventListener('click', () => {
      if (!confirm(t('confirmReset'))) return;
      loadDoc(clone(window.SAMPLE_DATA), { fileName: 'sdg2_campus_food_waste_infographic.json', autoSync: false });
      toast(t('resetDone'), 'ok');
    });
    $('#btnNew').addEventListener('click', () => {
      if (!confirm(t('confirmNew'))) return;
      loadDoc(blankDoc(), { fileName: 'sdgs_infographic.json', autoSync: true });
      showTab('info');
      toast(t('newDone'), 'ok');
    });

    // JSON 原始碼
    const ta = $('#jsonText');
    ta.addEventListener('input', () => {
      jsonDirty = true;
      try { JSON.parse(ta.value); ta.classList.remove('invalid'); $('#jsonStatus').textContent = t('jsonValid'); }
      catch (e) { ta.classList.add('invalid'); $('#jsonStatus').textContent = t('jsonInvalid', { e: e.message.slice(0, 60) }); }
    });
    $('#btnApplyJson').addEventListener('click', () => {
      try {
        const d = JSON.parse(ta.value);
        loadDoc(d, { autoSync: false });
        jsonDirty = false;
        refreshJsonIfVisible(true);
        toast(t('jsonApplied'), 'ok');
        Sound.play('success');
      } catch (e) {
        toast(t('parseError', { e: e.message }), 'err');
        Sound.play('error');
      }
    });
    $('#btnCopyJson').addEventListener('click', () => copyText(ta.value));

    // 預覽浮層
    $('#btnPreview').addEventListener('click', () => {
      document.body.classList.toggle('preview-open');
      Sound.play(document.body.classList.contains('preview-open') ? 'open' : 'close');
    });
    $('#btnPreviewClose').addEventListener('click', closePreview);

    // 拖放開啟
    let dragDepth = 0;
    const hasFiles = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
    window.addEventListener('dragenter', e => { if (!hasFiles(e)) return; dragDepth++; $('#dropOverlay').hidden = false; });
    window.addEventListener('dragleave', () => { dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) $('#dropOverlay').hidden = true; });
    window.addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });
    window.addEventListener('drop', e => {
      if (!hasFiles(e)) return;
      e.preventDefault(); dragDepth = 0; $('#dropOverlay').hidden = true;
      readFile(e.dataTransfer.files[0]);
    });

    // 快捷鍵
    document.addEventListener('keydown', e => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); saveJson(); }
      else if (mod && e.key.toLowerCase() === 'o') { e.preventDefault(); openFile(); }
      else if (e.key === 'Escape' && document.body.classList.contains('preview-open')) closePreview();
    });

    // 按鈕點擊音效
    document.addEventListener('click', e => {
      if (e.target.closest('.btn, .nav-item, .panel-toggle, .style-card, .ratio-card') && !e.target.closest('#btnSave, #btnSave2, [data-copy], #btnRegen, #btnPreview, #btnSettings')) Sound.play('click');
    });

    // 設定變更
    Settings.onChange(key => {
      if (key === 'lang' || key === undefined) {
        renderStyles(); renderRatio(); renderPanels(); renderPreview(); updateCounters(); updateSummary();
        if (meta.tab === 'json' && !jsonDirty) refreshJsonIfVisible(true);
      }
      const layout = document.documentElement.dataset.layout;
      if (layout === 'wide' || layout === 'split') closePreview();
    });
  }

  function closePreview() { document.body.classList.remove('preview-open'); }

  /* role=radio 群組的方向鍵操作 */
  function radioKeys(container, sel, onPick) {
    container.addEventListener('keydown', e => {
      const items = $$(sel, container);
      const i = items.indexOf(document.activeElement);
      if (i < 0) return;
      let j = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % items.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + items.length) % items.length;
      if (j == null) return;
      e.preventDefault();
      const id = items[j].dataset.style || `${items[j].dataset.w}:${items[j].dataset.h}`;
      onPick(items[j]);
      const again = $$(sel, container).find(el => (el.dataset.style || `${el.dataset.w}:${el.dataset.h}`) === id);
      again && again.focus();
    });
  }

  /* =========================================================
     PWA
     ========================================================= */
  let deferredPrompt = null;
  function setupPWA() {
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('./sw.js').then(reg => {
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          nw && nw.addEventListener('statechange', () => {
            if (nw.state === 'installed') toast(navigator.serviceWorker.controller ? t('swUpdated') : t('offlineReady'));
          });
        });
      }).catch(() => { /* 略過 */ });
    }
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      deferredPrompt = e;
      $('#btnInstall').hidden = false;
    });
    $('#btnInstall').addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      $('#btnInstall').hidden = true;
    });
    window.addEventListener('appinstalled', () => { $('#btnInstall').hidden = true; });
  }

  /* =========================================================
     啟動
     ========================================================= */
  function init() {
    Settings.init();
    fillLists();
    try { Object.assign(meta, JSON.parse(localStorage.getItem(LS_META) || '{}')); } catch (e) { /* ignore */ }
    let restored = false;
    try {
      const saved = localStorage.getItem(LS_DOC);
      if (saved) { doc = normalize(JSON.parse(saved)); restored = true; }
    } catch (e) { doc = null; }
    if (!doc) {
      doc = normalize(clone(window.SAMPLE_DATA));
      meta.autoSync = false;
    }
    expanded = doc.infographic_8_storyboards_description.storyboards.map((_, i) => i === 0);
    bindEvents();
    renderAll();
    showTab(['info', 'style', 'layout', 'headfoot', 'panels', 'prompt', 'json'].includes(meta.tab) ? meta.tab : 'info');
    setupPWA();
    if (restored) setTimeout(() => toast(t('restored')), 400);
  }

  window.App = { toast, get doc() { return doc; } };
  document.addEventListener('DOMContentLoaded', init);
})();
