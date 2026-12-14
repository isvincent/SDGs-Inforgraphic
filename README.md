# 🌏 SDGs 資訊圖表 JSON 編輯器

> 給高中師生使用的網頁工具：開啟由 AI 產生的「SDGs 資訊圖表 JSON 檔」，在網頁上修改**繪圖風格、輸出比例、8 個分鏡內容與完整繪圖提示詞**，再儲存成新的 JSON 檔。
> 純前端（HTML + CSS + JavaScript），不需安裝、不需伺服器資料庫，支援 **RWD 響應式版面** 與 **PWA 離線安裝**。

範例檔案以「SDG 2 消除飢餓 × 校園剩食」為主題，內容來自以下提示詞的產出：

> 我想設計一張視覺化的資訊圖表，基於 SDGs 的議題：SDG 2、主題：校園剩食……將內容輸出為一個 JSON 檔：(1) 繪圖風格 (2) 8 個分鏡完全融入一張資訊圖表的完整描述 (3) 完整的繪圖提示詞。

---

## ✨ 功能一覽

| 區段 | 功能 |
| --- | --- |
| 📋 專案資訊 | 修改 SDG 目標（內建 17 項 SDGs 選單）、主題、受眾、學習面向（認知／信念／行動） |
| 🎨 繪圖風格 | **10 種繪圖風格**一鍵套用；也可直接改寫描述成為「自訂風格」；4 種角色配色可用調色盤挑色 |
| 📐 輸出格式 | **9:16、16:9、3:4、4:3、1:1、2:3、3:2** 與自訂比例；可自動改寫「版面結構」描述（直式 2×4、橫式 4×2、正方形九宮格） |
| 🏷️ 頁首頁尾 | 修改大標題、副標題、視覺元素與頁尾標語 |
| 🎬 分鏡內容 | 每個分鏡的編號、學習面向、標籤、標題、核心訊息、畫面描述皆可修改；支援上移／下移、複製、刪除、新增、重新編號 |
| ✨ 繪圖提示詞 | 依目前內容**自動組合繁中＋英文完整提示詞**（含 `--ar` 比例參數），可手動微調、一鍵複製 |
| { } JSON 檔案 | 檢視／直接編修 JSON 原始碼（即時檢查格式）、自訂檔名、**儲存為 JSON 檔**、開啟檔案、新建空白範本、還原範例 |
| 👁️ 即時預覽 | 依比例、配色與分鏡排列繪製版面示意圖，修改後立即更新 |

### 10 種繪圖風格

1. 🎨 現代扁平向量插畫（Modern Flat Vector Illustration）
2. 🖌️ 手繪水彩繪本（Hand-painted Watercolor Storybook）
3. 🧊 等距 3D 插畫（Isometric 3D Illustration）
4. 🧸 3D 黏土風（3D Claymorphism Render）
5. ✨ 日系動漫插畫（Japanese Anime Illustration）
6. ✂️ 剪紙拼貼（Layered Paper-cut Collage）
7. 🖨️ 復古 Riso 印刷（Retro Risograph Print）
8. 📐 極簡線條圖示（Minimal Line-icon Infographic）
9. 📝 塗鴉視覺筆記（Doodle Sketchnote）
10. 👾 像素藝術（8-bit Pixel Art）

### ⚙️ 顯示與操作設定（七大切換）

點右上角 ⚙️ 開啟設定面板，所有設定會記在瀏覽器中，下次開啟自動套用。

| # | 設定 | 選項 | 說明 |
| --- | --- | --- | --- |
| 1 | 全螢幕 | 開啟／關閉 | 使用 Fullscreen API；按 Esc 離開時會自動同步狀態 |
| 2 | 音效 | 開啟／關閉 | 以 Web Audio API 即時合成提示音，不需音檔 |
| 3 | 裝置 | 自動／手機／平板／電腦 | 「自動」依視窗寬度判斷；強制較小裝置時會以外框模擬該裝置寬度 |
| 4 | 版面 | 自動／直式／橫式 | 直式＝單欄（預覽改為浮層）；橫式＝多欄並排 |
| 5 | 語言 | 繁體中文／English | 切換介面語言（JSON 內容不會被翻譯） |
| 6 | 字體 | 縮小／標準／放大 | 87.5%／100%／118.75% |
| 7 | 色系 | 跟隨系統／亮色／暗色 | 「跟隨系統」會即時跟著作業系統深淺色切換 |

### 其他貼心設計

- 💾 **自動暫存**：編輯內容即時存在瀏覽器（localStorage），關掉再開也不會遺失。
- ⌨️ 快捷鍵：`Ctrl/⌘ + S` 儲存、`Ctrl/⌘ + O` 開啟、`Esc` 關閉面板。
- 🖱️ 直接把 `.json` 檔**拖曳**到網頁即可開啟。
- 🔄 提示詞同步：開啟既有檔案時保留原本精心撰寫的提示詞；修改內容後「繪圖提示詞」分頁會出現 ⚠️ 提醒，可一鍵重新產生。
- ♿ 無障礙：鍵盤可操作（方向鍵切換分頁與選項）、焦點樣式清楚、支援「減少動態效果」。
- 🧩 保留未知欄位：JSON 中額外的欄位不會被刪除。

---

## 📁 專案架構

```
sdgs-infographic-json-editor/
├── index.html                 # 首頁（主程式介面）
├── manifest.webmanifest       # PWA 設定（名稱、圖示、啟動網址）
├── sw.js                      # Service Worker（離線快取）
├── README.md                  # 說明文件
├── .nojekyll                  # 讓 GitHub Pages 原樣提供檔案
├── css/
│   └── style.css              # 樣式：RWD、亮／暗色、字體大小、裝置模擬
├── js/
│   ├── i18n.js                # 介面多語系（繁中／英文）
│   ├── presets.js             # 10 種繪圖風格、輸出比例、SDGs 清單
│   ├── sample-data.js         # 內建範例（離線或直接開檔時使用）
│   ├── sound.js               # Web Audio 音效
│   ├── settings.js            # ⚙️ 顯示與操作設定（七大切換）
│   └── app.js                 # 編輯器主程式（載入、編輯、預覽、提示詞、存檔、PWA）
├── data/
│   └── sample.json            # 範例 JSON（SDG 2 校園剩食）
└── icons/
    ├── icon.svg
    ├── icon-192.png
    ├── icon-512.png
    ├── icon-maskable-512.png
    └── apple-touch-icon.png
```

---

## 🧾 JSON 結構

```jsonc
{
  "project_info": {
    "sdg": "SDG 2 消除飢餓 (Zero Hunger)",
    "topic": "校園剩食 (Campus Food Waste)",
    "target_audience": "高中學生 (High School Students)",
    "aspect_ratio": "9:16 直式版面 (Vertical)",
    "learning_dimensions": ["認知 (Cognition)", "信念 (Belief)", "行動 (Action)"]
  },
  "drawing_style": {
    "style_preset": "flat-vector",          // 選用風格時由編輯器寫入
    "visual_style": "……",
    "color_palette": { "primary": "", "secondary": "", "accent": "", "background": "" },
    "typography_and_layout": { "layout_structure": "", "typography": "" }
  },
  "infographic_8_storyboards_description": {
    "header": { "title": "", "subtitle": "", "visual_elements": "" },
    "storyboards": [
      { "panel_number": "01", "dimension": "", "tag": "", "title": "", "key_message": "", "visual_description": "" }
      // …共 8 個
    ],
    "footer": { "text": "", "visual_elements": "" }
  },
  "complete_image_generation_prompt": {
    "traditional_chinese_prompt": "",
    "english_prompt": ""
  }
}
```

---

## 🚀 使用方式

### 1. 直接開啟（最快）

雙擊 `index.html` 即可使用全部編輯功能（此方式不會啟用 PWA 離線功能）。

### 2. 本機伺服器（可測試 PWA）

```bash
# 擇一即可
python -m http.server 8000
npx serve .
```

再用瀏覽器開啟 <http://localhost:8000>。

### 3. 操作流程

1. 按 **📂 開啟** 載入 AI 產生的 JSON（或拖曳檔案進網頁）；第一次開啟會顯示 SDG 2 範例。
2. 依序在左側（手機版為底部）分頁中修改內容，右側預覽即時更新。
3. 到 **✨ 繪圖提示詞** 按「🔄 依目前內容重新產生」，再複製到 AI 繪圖工具。
4. 按 **💾 儲存 JSON** 下載修改後的檔案。

---

## 🐙 上傳到 GitHub 並發布 GitHub Pages

```bash
cd sdgs-infographic-json-editor
git init
git add .
git commit -m "SDGs 資訊圖表 JSON 編輯器"
git branch -M main
git remote add origin https://github.com/<你的帳號>/sdgs-infographic-json-editor.git
git push -u origin main
```

1. 到 GitHub 儲存庫 → **Settings** → **Pages**。
2. **Source** 選 `Deploy from a branch`，Branch 選 `main`、資料夾 `/ (root)`，按 **Save**。
3. 約 1 分鐘後即可在 `https://<你的帳號>.github.io/sdgs-infographic-json-editor/` 使用。
4. 用手機開啟後，選「加入主畫面」即可像 App 一樣離線使用。

> 所有路徑皆為相對路徑（`./`），放在任何子目錄都能運作。
> 更新程式後若要讓使用者立即拿到新版，請修改 `sw.js` 中的 `CACHE` 版本號。

---

## 🧑‍🏫 教學建議

- **分組任務**：各組選定一個 SDG 與校園議題，用 AI 產生 JSON 後，以本工具討論並修改每個分鏡的「認知 → 信念 → 行動」脈絡。
- **風格比較**：同一份內容切換不同繪圖風格與比例，比較哪一種最適合目標受眾與展示場合（IG 限動 9:16、簡報 16:9、海報 3:4）。
- **提示詞素養**：比較自動產生與手動修改的提示詞，討論哪些描述能讓 AI 畫得更準確。

---

## 🛠️ 技術說明

- 原生 HTML／CSS／JavaScript，無框架、無建置步驟、無外部相依套件。
- CSS Container Query（`cqw`）讓預覽圖文字隨畫布縮放；`color-mix()`、`dvh` 等現代語法（支援 Chrome、Edge、Safari、Firefox 近期版本）。
- 儲存檔案優先使用 File System Access API（可選擇儲存位置），不支援時自動改為下載。

## 📄 授權

可自由用於教學與非商業用途。SDGs 名稱與色彩屬聯合國永續發展目標公開資訊。
