/* 預設資料：10 種繪圖風格、輸出比例、SDG 清單、學習面向 */
(function () {
  'use strict';

  const STYLE_PRESETS = [
    {
      id: 'flat-vector', emoji: '🎨', zh: '現代扁平向量插畫', en: 'Modern Flat Vector Illustration',
      descZh: '線條清晰俐落、色塊乾淨，結合溫暖手繪質感，角色生動友善，適合高中生閱讀與課堂海報展示。',
      descEn: 'clean crisp lines and solid color blocks with a warm hand-drawn editorial texture, friendly lively characters, classroom-poster friendly',
      thumb: 'linear-gradient(135deg,#DDA63A 0 50%,#2E6F40 50% 100%)'
    },
    {
      id: 'watercolor', emoji: '🖌️', zh: '手繪水彩繪本', en: 'Hand-painted Watercolor Storybook',
      descZh: '柔和的水彩暈染搭配鉛筆線稿，保留紙張紋理，營造溫柔療癒的繪本氛圍。',
      descEn: 'soft watercolor washes with delicate pencil outlines, visible paper grain, gentle and heart-warming storybook mood',
      thumb: 'radial-gradient(circle at 30% 30%,#9CC9E3,transparent 55%),radial-gradient(circle at 70% 70%,#F2B5A0,transparent 55%),#FBF6EC'
    },
    {
      id: 'isometric', emoji: '🧊', zh: '等距 3D 插畫', en: 'Isometric 3D Illustration',
      descZh: '30 度等距視角的立體場景與物件，層次分明，兼具科技感與資訊圖表的清晰度。',
      descEn: 'isometric 30-degree 3D scenes and objects, crisp geometric shapes, layered depth, clean tech-infographic look',
      thumb: 'conic-gradient(from 210deg at 50% 50%,#5B8DEF 0 120deg,#3A64C8 0 240deg,#8FB2FF 0)'
    },
    {
      id: 'clay', emoji: '🧸', zh: '3D 黏土風', en: '3D Claymorphism Render',
      descZh: '圓潤飽滿的黏土質感 3D 物件，柔和攝影棚光影與粉嫩色調，親切可愛、觸感十足。',
      descEn: 'soft rounded clay-like 3D objects, gentle studio lighting, pastel tones, playful and tactile',
      thumb: 'radial-gradient(circle at 35% 35%,#FFD6E0 0 22%,transparent 23%),radial-gradient(circle at 65% 60%,#C8E7D4 0 26%,transparent 27%),#F5ECFF'
    },
    {
      id: 'anime', emoji: '✨', zh: '日系動漫插畫', en: 'Japanese Anime Illustration',
      descZh: '清透明亮的日系動漫人物與校園場景，賽璐璐上色，青春洋溢、充滿故事感。',
      descEn: 'bright Japanese anime style, cel shading, expressive student characters, youthful school atmosphere',
      thumb: 'linear-gradient(160deg,#8EC5FC,#E0C3FC)'
    },
    {
      id: 'papercut', emoji: '✂️', zh: '剪紙拼貼', en: 'Layered Paper-cut Collage',
      descZh: '多層紙張剪裁堆疊，層與層之間有細緻陰影與紙纖維紋理，手作溫度強烈。',
      descEn: 'layered paper-cut collage with subtle drop shadows between layers, paper fiber texture, handcrafted feel',
      thumb: 'radial-gradient(ellipse at 50% 120%,#2E6F40 0 40%,#81B29A 40% 55%,#CFE5D6 55% 70%,#F4EBD9 70%)'
    },
    {
      id: 'riso', emoji: '🖨️', zh: '復古 Riso 印刷', en: 'Retro Risograph Print',
      descZh: '限定套色的孔版印刷效果，顆粒網點與輕微錯版，復古又具設計感。',
      descEn: 'risograph print look, limited spot colors, grainy halftone texture, slight misregistration, retro zine design',
      thumb: 'radial-gradient(circle at 40% 45%,#FF5C8A 0 26%,transparent 27%),radial-gradient(circle at 60% 55%,#2F6BFF 0 26%,transparent 27%),#F7F1E3'
    },
    {
      id: 'line-icon', emoji: '📐', zh: '極簡線條圖示', en: 'Minimal Line-icon Infographic',
      descZh: '單一粗細的線條圖示、大量留白與少量強調色，資訊層級清楚，專業而簡潔。',
      descEn: 'minimal monoline icons, generous whitespace, restrained accent colors, clean professional data design',
      thumb: 'repeating-linear-gradient(90deg,#FFFFFF 0 14px,#D9DEE4 14px 16px),#FFF'
    },
    {
      id: 'sketchnote', emoji: '📝', zh: '塗鴉視覺筆記', en: 'Doodle Sketchnote',
      descZh: '像手繪筆記一樣的塗鴉圖示、手寫感標題、箭頭與對話框，活潑又容易理解。',
      descEn: 'hand-drawn sketchnote doodles, marker hand-lettering, arrows and speech bubbles, notebook-paper vibe',
      thumb: 'repeating-linear-gradient(0deg,#FFFDF5 0 13px,#C9DDF2 13px 14px)'
    },
    {
      id: 'pixel', emoji: '👾', zh: '像素藝術', en: '8-bit Pixel Art',
      descZh: '復古電玩像素風格，方塊化的角色與道具，搭配遊戲關卡式的閱讀動線。',
      descEn: 'retro 8-bit pixel art, blocky characters and items, game-level style progression path',
      thumb: 'conic-gradient(#6BCB77 0 25%,#4D96FF 0 50%,#6BCB77 0 75%,#4D96FF 0) 0 0/16px 16px'
    }
  ];

  /* 常用輸出比例 */
  const RATIOS = [
    { w: 9, h: 16, use: 'IG 限動・手機長圖' },
    { w: 16, h: 9, use: '簡報・螢幕' },
    { w: 3, h: 4, use: '直式海報' },
    { w: 4, h: 3, use: '橫式海報' },
    { w: 1, h: 1, use: 'IG 貼文' },
    { w: 2, h: 3, use: 'A 系列直式' },
    { w: 3, h: 2, use: 'A 系列橫式' }
  ];
  const RATIO_USE_EN = ['Stories / phone', 'Slides / screen', 'Portrait poster', 'Landscape poster', 'Square post', 'Portrait print', 'Landscape print'];

  const SDGS = [
    'SDG 1 消除貧窮 (No Poverty)', 'SDG 2 消除飢餓 (Zero Hunger)', 'SDG 3 健康與福祉 (Good Health and Well-being)',
    'SDG 4 優質教育 (Quality Education)', 'SDG 5 性別平權 (Gender Equality)', 'SDG 6 淨水及衛生 (Clean Water and Sanitation)',
    'SDG 7 可負擔的潔淨能源 (Affordable and Clean Energy)', 'SDG 8 合適的工作及經濟成長 (Decent Work and Economic Growth)',
    'SDG 9 工業化、創新及基礎建設 (Industry, Innovation and Infrastructure)', 'SDG 10 減少不平等 (Reduced Inequalities)',
    'SDG 11 永續城鄉 (Sustainable Cities and Communities)', 'SDG 12 責任消費及生產 (Responsible Consumption and Production)',
    'SDG 13 氣候行動 (Climate Action)', 'SDG 14 保育海洋生態 (Life Below Water)', 'SDG 15 保育陸域生態 (Life on Land)',
    'SDG 16 和平、正義及健全制度 (Peace, Justice and Strong Institutions)', 'SDG 17 多元夥伴關係 (Partnerships for the Goals)'
  ];

  const DIMENSIONS = ['認知 (Cognition)', '信念 (Belief)', '行動 (Action)', '信念與行動 (Belief & Action)', '認知與信念 (Cognition & Belief)'];

  window.PRESETS = { STYLE_PRESETS, RATIOS, RATIO_USE_EN, SDGS, DIMENSIONS };
})();
