/* 介面多語系：繁體中文 / English（僅翻譯介面文字，不翻譯 JSON 內容） */
(function () {
  'use strict';

  const DICT = {
    'zh-Hant': {
      skip: '跳到主要內容',
      appTitle: 'SDGs 資訊圖表 JSON 編輯器',
      previewBtn: '版面預覽', previewShort: '預覽',
      openShort: '開啟', saveShort: '儲存 JSON',
      open: '📂 開啟', save: '💾 儲存 JSON',
      openTip: '開啟 JSON 檔 (Ctrl+O)', saveTip: '儲存為 JSON 檔 (Ctrl+S)',
      settingsTitle: '顯示與操作設定', close: '關閉', navLabel: '編輯區段',
      tabInfo: '專案資訊', tabStyle: '繪圖風格', tabLayout: '輸出格式', tabHeadFoot: '頁首頁尾',
      tabPanels: '分鏡內容', tabPrompt: '繪圖提示詞', tabJson: 'JSON 檔案',
      infoDesc: '設定 SDGs 目標、主題、受眾與學習面向。',
      fSdg: 'SDG 目標', fTopic: '主題', fAudience: '目標受眾', fRatioText: '版面比例（文字）',
      ratioHint: '請到「輸出格式」切換比例。', fDims: '學習面向（一行一個）',
      styleDesc: '從 10 種繪圖風格中挑選一種，或直接修改下方描述成為自訂風格。',
      fVisualStyle: '風格描述（visual_style）', paletteTitle: '配色計畫',
      paletteHint: '點色塊可挑色，會自動替換描述中的第一個色碼。',
      pPrimary: '主色 primary', pSecondary: '輔色 secondary', pAccent: '強調色 accent', pBackground: '背景色 background',
      customStyle: '自訂風格', customStyleEn: 'Custom style',
      layoutDesc: '選擇資訊圖表的輸出比例，版面描述與提示詞可自動同步。',
      customRatio: '自訂比例', apply: '套用',
      syncLayout: '切換比例時，自動改寫「版面結構」描述',
      fLayoutStructure: '版面結構（layout_structure）', fTypography: '字體排版（typography）',
      portrait: '直式', landscape: '橫式', square: '正方形',
      hfDesc: '資訊圖表最上方的大標題橫幅與最下方的結尾標語。',
      headerTitle: '頁首 Header', footerTitle: '頁尾 Footer',
      fTitle: '標題', fSubtitle: '副標題', fVisual: '視覺元素', fFooterText: '頁尾文字',
      panelsDesc: '逐一編修每個分鏡的面向、標籤、標題、核心訊息與畫面描述。',
      expandAll: '全部展開', collapseAll: '全部收合', renumber: '重新編號', addPanel: '＋ 新增分鏡',
      panelCount: '共 {n} 個分鏡', panelCountWarn: '共 {n} 個分鏡（建議 8 個）',
      fPanelNo: '編號', fDimension: '學習面向', fTag: '標籤', fPanelTitle: '分鏡標題',
      fKeyMessage: '核心訊息（key_message）', fVisualDesc: '畫面描述（visual_description）',
      moveUp: '上移', moveDown: '下移', duplicate: '複製此分鏡', remove: '刪除此分鏡',
      untitled: '（未命名分鏡）', confirmRemove: '確定要刪除分鏡 {n}「{t}」嗎？',
      promptDesc: '依目前的風格、比例與分鏡自動組合完整提示詞，也可手動微調。',
      autoSync: '自動同步提示詞（手動修改提示詞時會自動關閉）',
      regen: '🔄 依目前內容重新產生', zhPrompt: '繁體中文提示詞', enPrompt: '英文提示詞',
      copy: '📋 複製', chars: '{n} 字',
      jsonDesc: '檢視或直接修改 JSON 原始碼，並儲存成檔案。',
      fFileName: '檔名', fileActions: '檔案操作', newBlank: '🆕 新建空白', resetSample: '↺ 還原範例',
      jsonSource: 'JSON 原始碼', applyJson: '✔ 套用修改', jsonValid: '✓ 格式正確', jsonInvalid: '✗ 格式錯誤：{e}',
      previewTitle: '版面即時預覽', previewHint: '示意圖：呈現比例、配色與分鏡排列，非最終成品。',
      install: '📲 安裝為 App', resetSettings: '↺ 恢復預設設定', dropHere: '放開以開啟 JSON 檔',
      // settings
      sFullscreen: '全螢幕', sSound: '音效', sDevice: '裝置', sOrient: '版面', sLang: '語言', sFont: '字體', sTheme: '色系',
      o_on: '開啟', o_off: '關閉', o_auto: '自動', o_mobile: '手機', o_tablet: '平板', o_desktop: '電腦',
      o_portrait: '直式', o_landscape: '橫式', o_zh: '繁體中文', o_en: 'English',
      o_small: '縮小', o_normal: '標準', o_large: '放大', o_system: '跟隨系統', o_light: '亮色', o_dark: '暗色',
      nowAuto: '目前：{v}',
      envInfo: '偵測：{w}×{h}px・{d}・{o}',
      // toasts
      saved: '已儲存：{f}', loaded: '已開啟：{f}', copied: '已複製到剪貼簿', copyFail: '複製失敗，請手動選取複製',
      jsonApplied: 'JSON 已套用', parseError: '無法讀取 JSON：{e}', errNotObject: 'JSON 最外層必須是物件 { }',
      autoSyncOff: '已關閉自動同步，保留你手動修改的提示詞', regenDone: '提示詞已依目前內容重新產生',
      confirmReset: '確定要還原為範例內容嗎？目前未儲存的修改將會遺失。',
      confirmNew: '確定要新建空白的 8 分鏡範本嗎？目前未儲存的修改將會遺失。',
      resetDone: '已還原範例內容', newDone: '已建立空白範本', settingsReset: '設定已恢復預設',
      fsUnsupported: '此瀏覽器不支援全螢幕模式', ratioSet: '輸出比例：{r}', styleSet: '繪圖風格：{s}',
      panelAdded: '已新增分鏡', panelRemoved: '已刪除分鏡', renumbered: '已重新編號',
      restored: '已自動載入上次的編輯內容', offlineReady: '已可離線使用', badRatio: '請輸入 1–99 的整數',
      swUpdated: '已更新至新版本',
      blankTitle: '（請輸入資訊圖表標題）'
    },
    en: {
      skip: 'Skip to main content',
      appTitle: 'SDGs Infographic JSON Editor',
      previewBtn: 'Layout preview', previewShort: 'Preview',
      openShort: 'Open', saveShort: 'Save JSON',
      open: '📂 Open', save: '💾 Save JSON',
      openTip: 'Open a JSON file (Ctrl+O)', saveTip: 'Save as JSON file (Ctrl+S)',
      settingsTitle: 'Display & Controls', close: 'Close', navLabel: 'Editor sections',
      tabInfo: 'Project', tabStyle: 'Art Style', tabLayout: 'Format', tabHeadFoot: 'Header/Footer',
      tabPanels: 'Storyboards', tabPrompt: 'Prompts', tabJson: 'JSON File',
      infoDesc: 'Set the SDG goal, topic, audience and learning dimensions.',
      fSdg: 'SDG goal', fTopic: 'Topic', fAudience: 'Target audience', fRatioText: 'Aspect ratio (text)',
      ratioHint: 'Change the ratio in “Format”.', fDims: 'Learning dimensions (one per line)',
      styleDesc: 'Pick one of 10 art styles, or edit the description below to make a custom style.',
      fVisualStyle: 'Style description (visual_style)', paletteTitle: 'Color palette',
      paletteHint: 'Click a swatch to pick a color; it replaces the first hex code in the text.',
      pPrimary: 'Primary', pSecondary: 'Secondary', pAccent: 'Accent', pBackground: 'Background',
      customStyle: 'Custom style', customStyleEn: 'Custom style',
      layoutDesc: 'Choose the output aspect ratio; layout text and prompts can sync automatically.',
      customRatio: 'Custom ratio', apply: 'Apply',
      syncLayout: 'Rewrite the “layout structure” text when the ratio changes',
      fLayoutStructure: 'Layout structure', fTypography: 'Typography',
      portrait: 'Portrait', landscape: 'Landscape', square: 'Square',
      hfDesc: 'The title banner at the top and the closing banner at the bottom.',
      headerTitle: 'Header', footerTitle: 'Footer',
      fTitle: 'Title', fSubtitle: 'Subtitle', fVisual: 'Visual elements', fFooterText: 'Footer text',
      panelsDesc: 'Edit each panel’s dimension, tag, title, key message and visual description.',
      expandAll: 'Expand all', collapseAll: 'Collapse all', renumber: 'Renumber', addPanel: '＋ Add panel',
      panelCount: '{n} panels', panelCountWarn: '{n} panels (8 recommended)',
      fPanelNo: 'No.', fDimension: 'Dimension', fTag: 'Tag', fPanelTitle: 'Panel title',
      fKeyMessage: 'Key message', fVisualDesc: 'Visual description',
      moveUp: 'Move up', moveDown: 'Move down', duplicate: 'Duplicate panel', remove: 'Delete panel',
      untitled: '(Untitled panel)', confirmRemove: 'Delete panel {n} “{t}”?',
      promptDesc: 'Build the full prompts from the current style, ratio and panels, then fine-tune by hand.',
      autoSync: 'Auto-sync prompts (turns off when you edit a prompt by hand)',
      regen: '🔄 Regenerate from content', zhPrompt: 'Traditional Chinese prompt', enPrompt: 'English prompt',
      copy: '📋 Copy', chars: '{n} chars',
      jsonDesc: 'View or edit the raw JSON and save it as a file.',
      fFileName: 'File name', fileActions: 'File actions', newBlank: '🆕 New blank', resetSample: '↺ Restore sample',
      jsonSource: 'JSON source', applyJson: '✔ Apply changes', jsonValid: '✓ Valid JSON', jsonInvalid: '✗ Invalid: {e}',
      previewTitle: 'Live layout preview', previewHint: 'Mock-up of ratio, colors and panel order — not the final art.',
      install: '📲 Install app', resetSettings: '↺ Reset settings', dropHere: 'Drop to open the JSON file',
      sFullscreen: 'Fullscreen', sSound: 'Sound', sDevice: 'Device', sOrient: 'Layout', sLang: 'Language', sFont: 'Font size', sTheme: 'Theme',
      o_on: 'On', o_off: 'Off', o_auto: 'Auto', o_mobile: 'Phone', o_tablet: 'Tablet', o_desktop: 'Desktop',
      o_portrait: 'Portrait', o_landscape: 'Landscape', o_zh: '繁體中文', o_en: 'English',
      o_small: 'Small', o_normal: 'Normal', o_large: 'Large', o_system: 'System', o_light: 'Light', o_dark: 'Dark',
      nowAuto: 'Now: {v}',
      envInfo: 'Detected: {w}×{h}px · {d} · {o}',
      saved: 'Saved: {f}', loaded: 'Opened: {f}', copied: 'Copied to clipboard', copyFail: 'Copy failed — please copy manually',
      jsonApplied: 'JSON applied', parseError: 'Cannot read JSON: {e}', errNotObject: 'The top level must be a JSON object { }',
      autoSyncOff: 'Auto-sync turned off to keep your manual prompt edits', regenDone: 'Prompts regenerated from current content',
      confirmReset: 'Restore the sample content? Unsaved changes will be lost.',
      confirmNew: 'Create a blank 8-panel template? Unsaved changes will be lost.',
      resetDone: 'Sample restored', newDone: 'Blank template created', settingsReset: 'Settings reset',
      fsUnsupported: 'Fullscreen is not supported in this browser', ratioSet: 'Aspect ratio: {r}', styleSet: 'Art style: {s}',
      panelAdded: 'Panel added', panelRemoved: 'Panel deleted', renumbered: 'Panels renumbered',
      restored: 'Restored your last session', offlineReady: 'Ready to work offline', badRatio: 'Enter whole numbers 1–99',
      swUpdated: 'Updated to the latest version',
      blankTitle: '(Enter the infographic title)'
    }
  };

  let lang = 'zh-Hant';

  function t(key, vars) {
    const table = DICT[lang] || DICT['zh-Hant'];
    let s = table[key];
    if (s == null) s = DICT['zh-Hant'][key];
    if (s == null) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
    return s;
  }

  function apply(root) {
    root = root || document;
    root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
    root.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    root.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  }

  function setLang(l) {
    lang = DICT[l] ? l : 'zh-Hant';
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hant';
    document.title = t('appTitle');
    apply(document);
  }

  window.I18N = { t, apply, setLang, get lang() { return lang; } };
})();
