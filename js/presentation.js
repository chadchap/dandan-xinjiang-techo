/* ==========================================================================
   DanDan Xinjiang — Live-Linked Public Travel Presentation Engine (v1.0)
   Reads ./data/presentation-deck.json dynamically (auto-expands Day 10-12).
   Supports 繁體中文 / 日本語 / ภาษาไทย, Keyboard/Swipe, Overview Grid, Lightbox.
   ========================================================================== */
(function () {
  'use strict';

  const LANG_STORAGE_KEY = 'dandan_techo_lang_v1';
  const DECK_URL = './data/presentation-deck.json?v=6.9';

  const UI = {
    zh: {
      htmlLang: 'zh-Hant-HK',
      pageTitle: '蛋蛋的新疆冬旅 · 公開簡報版',
      brand: 'DANDAN · XINJIANG',
      gridBtn: '總覽',
      techoLink: '手帳版',
      prev: '上一頁',
      next: '下一頁',
      overviewTitle: '全部投影片章節一覽',
      overviewEyebrow: 'PRESENTATION DIRECTOR · 投影片總覽',
      coverEyebrow: 'ACT I · PUBLIC TRAVEL KEYNOTE',
      coverLive: (pub, tot) => `實時連動 · 已收錄 ${pub} / ${tot} 日`,
      coverTitle: '蛋蛋的新疆冬旅',
      coverHook: '從烏魯木齊大巴扎到阿禾公路雪鄉、禾木粉雪、喀納斯冰湖、魔鬼城雅丹、賽里木湖藍冰、伊寧天鵝泉到天山天池收官——完整 12 日北疆冰雪大環線公開簡報。',
      mDays: '日連載中',
      mPhotos: '張實拍精選',
      mCities: '座新疆城市',
      mPitfalls: '項冬季避雷',
      ctaStart: '開始瀏覽簡報',
      ctaTecho: '進入完整手帳版',
      muteOn: '開啟聲音',
      muteOff: '靜音播放',
      syncFoot: (ts) => `自動連動自蛋蛋日記 · 最後同步：${ts}`,
      bpEyebrow: 'ACT II · 12-DAY ROUTE BLUEPRINT',
      bpTitle: '12 日北疆冰雪大環線 · 實時連載總覽',
      bpSub: '點擊任何已發佈章節即可直達該日簡報；Day 10–12 待 Grok Bot 蛋蛋更新手帳後自動擴展。',
      kpiDays: '已收錄日數（12 日環線）',
      kpiPhotos: '已落地實拍相片',
      kpiRecords: '旅遊實戰攻略條目',
      kpiPitfalls: '冬季高風險避雷提醒',
      stPublished: '已收錄',
      stUpcoming: '即將連載',
      chEyebrow: (day, date) => `ACT III · CHAPTER ${String(day).padStart(2, '0')} · DAY ${day} · ${date}`,
      zoomHint: '放大相片',
      lblHighlights: '✦ 當日核心亮點',
      lblFoodStay: '🍜 精選美食與住宿',
      lblTip: '❄️ 冬季實戰貼士',
      btnReadDay: (day) => `閱讀 Day ${day} 完整手帳 →`,
      chMeta: (db, pit) => `本頁連動 ${db} 條攻略 · ${pit} 項避雷`,
      curatedEyebrow: 'ACT IV · CURATED STAYS & WINTER EATS',
      curatedTitle: '嚴選冬季住宿 × 地道新疆必食',
      curatedSub: '全部摘自蛋蛋日記與 112 條實戰攻略庫，保留實查參考價位與實戰備註。',
      staysTitle: '🏨 嚴選冬季住宿',
      eatsTitle: '🍲 地道必食新疆味',
      radarEyebrow: 'ACT IV · WINTER SURVIVAL RADAR',
      radarTitle: '北疆冬季避雷雷達 · 高風險實戰提醒',
      radarSub: '零下雪道、高寒包車、景區預約與冬季休市實測重點，幫你避開最常見伏位。',
      radarBadge: (hi, tot) => `${hi} 項高風險 ／ 共 ${tot} 項實測避雷`,
      btnOpenDb: '開啟完整 112 條實戰攻略庫 →',
      finEyebrow: 'ACT V · LIVE-LINKED PIPELINE & FINALE',
      finTitle: '旅程未完待續 · 下一站伊犁天鵝泉',
      finSub: '本公開簡報與蛋蛋互動手帳深度連動——每當 Grok Bot 蛋蛋寫出新一日旅程，系統自動更新手帳並同步升維至本簡報。',
      pipeHeader: '三段式自動連動工作線（ZERO MANUAL REWRITE）',
      pipe1Title: '1. Grok Bot 蛋蛋寫手帳',
      pipe1Desc: '每日旅拍與真實感受寫入雲端，鎖定原汁原味廣東話文風與實拍影像。',
      pipe2Title: '2. 蛋蛋互動手帳自動更新',
      pipe2Desc: '每晚 22:00 BKK 自動同步至網站，生成 Day JSON、三語翻譯與旅遊避雷庫。',
      pipe3Title: '3. 公開簡報自動升維連動',
      pipe3Desc: '自動重建簡報結構、KPI 統計與最新章節投影片，零人手重複改稿。',
      btnCopyLink: '複製公開簡報連結',
      btnRestart: '回到封面',
      toastCopied: '已複製公開簡報連結！',
      ovCover: '封面影片 · 新疆冬旅開場',
      ovBlueprint: '12 日路線藍圖與實時統計',
      ovCurated: '嚴選冬季住宿 × 地道美食',
      ovRadar: '北疆冬季高風險避雷雷達',
      ovFinale: '旅程預告與自動連動工作線',
    },
    jp: {
      htmlLang: 'ja',
      pageTitle: 'だんだんの新疆冬旅 · 公開プレゼン版',
      brand: 'DANDAN · XINJIANG',
      gridBtn: '一覧',
      techoLink: '手帳版',
      prev: '前へ',
      next: '次へ',
      overviewTitle: '全スライド・チャプター一覧',
      overviewEyebrow: 'PRESENTATION DIRECTOR · SLIDE INDEX',
      coverEyebrow: 'ACT I · PUBLIC TRAVEL KEYNOTE',
      coverLive: (pub, tot) => `LIVE SYNC · ${pub} / ${tot} 日目公開中`,
      coverTitle: 'だんだんの新疆冬旅',
      coverHook: 'ウルムチの大バザールから雪の禾木、凍るカナス湖、魔鬼城ヤルダン、そしてサイラム湖の青氷と伊寧の青い街並みへ。旅手帳と自動連動する公開プレゼンテーション。',
      mDays: '日間連載中',
      mPhotos: '枚の現地写真',
      mCities: 'つの新疆都市',
      mPitfalls: '件の冬旅注意点',
      ctaStart: 'プレゼンを見る',
      ctaTecho: '完全版・旅手帳へ',
      muteOn: '音声オン',
      muteOff: 'ミュート',
      syncFoot: (ts) => `旅手帳データと自動連動 · 最終同期：${ts}`,
      bpEyebrow: 'ACT II · 12-DAY ROUTE BLUEPRINT',
      bpTitle: '12日間・北新疆スノー大周遊マップ',
      bpSub: '公開済みの日程をクリックすると該当チャプターへ移動します。Day 10–12 は更新され次第自動で追加されます。',
      kpiDays: '公開済み日程（全12日）',
      kpiPhotos: '収録フォトギャラリー',
      kpiRecords: '現地スポット＆グルメDB',
      kpiPitfalls: '冬旅・高リスク注意点',
      stPublished: '公開中',
      stUpcoming: '次回更新',
      chEyebrow: (day, date) => `ACT III · CHAPTER ${String(day).padStart(2, '0')} · DAY ${day} · ${date}`,
      zoomHint: '写真を拡大',
      lblHighlights: '✦ この日のハイライト',
      lblFoodStay: '🍜 おすすめグルメ＆宿泊',
      lblTip: '❄️ 冬旅ワンポイント',
      btnReadDay: (day) => `Day ${day} の旅手帳を読む →`,
      chMeta: (db, pit) => `連動DB ${db} 件 · 注意点 ${pit} 件`,
      curatedEyebrow: 'ACT IV · CURATED STAYS & WINTER EATS',
      curatedTitle: '厳選ステイ × 新疆ご当地グルメ',
      curatedSub: '旅手帳と現地データベースから厳選した宿と名物料理。実勢価格と冬旅のリアルなメモ付き。',
      staysTitle: '🏨 厳選ウィンターステイ',
      eatsTitle: '🍲 必食・新疆グルメ',
      radarEyebrow: 'ACT IV · WINTER SURVIVAL RADAR',
      radarTitle: '北新疆・冬旅リスク＆回避レーダー',
      radarSub: '極寒の雪道・事前予約制の景勝地・冬季休業など、現地でつまずきやすい重要ポイントを凝縮。',
      radarBadge: (hi, tot) => `高リスク ${hi} 件 ／ 全 ${tot} 件の注意点`,
      btnOpenDb: '全 112 件の攻略データベースを開く →',
      finEyebrow: 'ACT V · LIVE-LINKED PIPELINE & FINALE',
      finTitle: '旅はまだ続く · 次は伊犁・白鳥の泉へ',
      finSub: 'この公開プレゼンは旅手帳と完全連動。新しい日記が追加されると、自動でスライドと統計が最新化されます。',
      pipeHeader: '3段階・自動連動パイプライン（LIVE SYNC）',
      pipe1Title: '1. Grok Bot が旅日記を執筆',
      pipe1Desc: '日々の旅写真とリアルな記録をクラウドへ保存。オリジナルの世界観をそのまま保持。',
      pipe2Title: '2. 旅手帳アプリが自動更新',
      pipe2Desc: '毎晩 22:00 BKK に自動同期し、日別データ・3言語翻訳・観光攻略DBを更新。',
      pipe3Title: '3. 公開プレゼンが自動で升維',
      pipe3Desc: '新チャプター・写真・KPIを自動生成し、手作業ゼロで公開スライドを最新化。',
      btnCopyLink: '公開プレゼンのURLをコピー',
      btnRestart: '表紙に戻る',
      toastCopied: '公開プレゼンのURLをコピーしました！',
      ovCover: 'カバー動画 · 新疆冬旅オープニング',
      ovBlueprint: '12日間ルート全体図＆統計',
      ovCurated: '厳選ステイ × 新疆ご当地グルメ',
      ovRadar: '北新疆・冬旅リスク回避レーダー',
      ovFinale: '今後の予定＆自動連動パイプライン',
    },
    th: {
      htmlLang: 'th',
      pageTitle: 'ทริปฤดูหนาวซินเจียงของตั้นตั้น · โหมดพรีเซนต์สาธารณะ',
      brand: 'DANDAN · XINJIANG',
      gridBtn: 'ภาพรวม',
      techoLink: 'สมุดบันทึก',
      prev: 'ก่อนหน้า',
      next: 'ถัดไป',
      overviewTitle: 'ภาพรวมสไลด์ทุกบทของทริป',
      overviewEyebrow: 'PRESENTATION DIRECTOR · สารบัญสไลด์',
      coverEyebrow: 'ACT I · PUBLIC TRAVEL KEYNOTE',
      coverLive: (pub, tot) => `ซิงก์อัตโนมัติ · บันทึกแล้ว ${pub} / ${tot} วัน`,
      coverTitle: 'บันทึกฤดูหนาวซินเจียงของตั้นตั้น',
      coverHook: 'จากแกรนด์บาซาร์อุรุมชี สู่หมู่บ้านหิมะเหอมู่ ทะเลสาบน้ำแข็งคานาสือ เมืองปีศาจย่าตาน จนถึงน้ำแข็งสีฟ้าทะเลสาบไซหลี่มู่และย่านสีฟ้าอี้หนิง — พรีเซนเทชันที่อัปเดตเชื่อมตรงกับสมุดบันทึกทริป',
      mDays: 'วันที่บันทึกแล้ว',
      mPhotos: 'ภาพถ่ายจริงคัดพิเศษ',
      mCities: 'เมืองในซินเจียง',
      mPitfalls: 'ข้อควรระวังหน้าหนาว',
      ctaStart: 'เริ่มชมพรีเซนเทชัน',
      ctaTecho: 'เปิดสมุดบันทึกฉบับเต็ม',
      muteOn: 'เปิดเสียง',
      muteOff: 'ปิดเสียง',
      syncFoot: (ts) => `เชื่อมข้อมูลอัตโนมัติจากสมุดบันทึก · อัปเดตล่าสุด: ${ts}`,
      bpEyebrow: 'ACT II · 12-DAY ROUTE BLUEPRINT',
      bpTitle: 'แผนที่เส้นทางลูปหิมะซินเจียงเหนือ 12 วัน',
      bpSub: 'แตะวันที่เผยแพร่แล้วเพื่อกระโดดไปยังสไลด์ของวันนั้นได้ทันที ส่วนวันที่ 10–12 จะเพิ่มให้อัตโนมัติเมื่อตั้นตั้นอัปเดตบันทึก',
      kpiDays: 'วันที่เผยแพร่แล้ว (ทริป 12 วัน)',
      kpiPhotos: 'ภาพถ่ายจริงตลอดเส้นทาง',
      kpiRecords: 'รายการคู่มือและร้านเด็ดในฐานข้อมูล',
      kpiPitfalls: 'จุดเสี่ยงสำคัญที่ต้องระวังหน้าหนาว',
      stPublished: 'เผยแพร่แล้ว',
      stUpcoming: 'รออัปเดต',
      chEyebrow: (day, date) => `ACT III · บทที่ ${String(day).padStart(2, '0')} · DAY ${day} · ${date}`,
      zoomHint: 'ขยายภาพ',
      lblHighlights: '✦ ไฮไลต์ประจำวัน',
      lblFoodStay: '🍜 ของอร่อยและที่พักคัดสรร',
      lblTip: '❄️ ทิปส์เอาตัวรอดหน้าหนาว',
      btnReadDay: (day) => `อ่านบันทึก Day ${day} ฉบับเต็ม →`,
      chMeta: (db, pit) => `เชื่อมข้อมูล ${db} รายการ · จุดต้องระวัง ${pit} ข้อ`,
      curatedEyebrow: 'ACT IV · CURATED STAYS & WINTER EATS',
      curatedTitle: 'ที่พักหน้าหนาวคัดสรร × ของอร่อยห้ามพลาด',
      curatedSub: 'รวบรวมตรงจากบันทึกจริงและฐานข้อมูล 112 รายการ พร้อมราคาอ้างอิงและข้อแนะนำหน้างาน',
      staysTitle: '🏨 ที่พักหน้าหนาวแนะนำ',
      eatsTitle: '🍲 ร้านเด็ดซินเจียงต้องลอง',
      radarEyebrow: 'ACT IV · WINTER SURVIVAL RADAR',
      radarTitle: 'เรดาร์จุดเสี่ยงหน้าหนาวซินเจียงเหนือ',
      radarSub: 'สรุปข้อควรระวังสำคัญ ทั้งถนนหิมะ การจองรถเข้าอุทยานล่วงหน้า และสถานที่ปิดช่วงฤดูหนาว',
      radarBadge: (hi, tot) => `ความเสี่ยงสูง ${hi} ข้อ / รวมทั้งหมด ${tot} ข้อ`,
      btnOpenDb: 'เปิดฐานข้อมูลเที่ยวซินเจียง 112 รายการ →',
      finEyebrow: 'ACT V · LIVE-LINKED PIPELINE & FINALE',
      finTitle: 'การเดินทางยังไม่จบ · สถานีต่อไปบึงหงส์อี้หลี',
      finSub: 'พรีเซนเทชันนี้เชื่อมตรงกับสมุดบันทึกทริปแบบอัตโนมัติ ทุกครั้งที่ตั้นตั้นเขียนตอนใหม่ ระบบจะอัปเดตสไลด์ให้ทันที',
      pipeHeader: 'ระบบซิงก์อัตโนมัติ 3 ขั้นตอน (LIVE SYNC)',
      pipe1Title: '1. Grok Bot ตั้นตั้นเขียนบันทึก',
      pipe1Desc: 'อัปโหลดบันทึกและภาพถ่ายจริงของแต่ละวันขึ้นคลาวด์ คงสไตล์และข้อมูลต้นฉบับครบถ้วน',
      pipe2Title: '2. สมุดบันทึกเว็บอัปเดตอัตโนมัติ',
      pipe2Desc: 'ระบบซิงก์ทุกคืน 22:00 น. พร้อมสร้างข้อมูลรายวัน แปล 3 ภาษา และอัปเดตฐานข้อมูลเที่ยว',
      pipe3Title: '3. พรีเซนเทชันสาธารณะอัปเดตตามทันที',
      pipe3Desc: 'สร้างสไลด์บทใหม่ อัปเดตสถิติ และภาพประกอบอัตโนมัติโดยไม่ต้องแก้ไขหน้าเว็บด้วยมือ',
      btnCopyLink: 'คัดลอกลิงก์พรีเซนเทชัน',
      btnRestart: 'กลับไปหน้าปก',
      toastCopied: 'คัดลอกลิงก์พรีเซนเทชันเรียบร้อยแล้ว!',
      ovCover: 'หน้าปกวิดีโอ · เปิดม่านซินเจียงฤดูหนาว',
      ovBlueprint: 'แผนที่เส้นทาง 12 วันและสถิติรวม',
      ovCurated: 'ที่พักหน้าหนาวคัดสรร × ของอร่อยซินเจียง',
      ovRadar: 'เรดาร์จุดเสี่ยงหน้าหนาวซินเจียงเหนือ',
      ovFinale: 'ตอนต่อไปและระบบซิงก์อัตโนมัติ',
    },
  };

  const state = {
    deck: null,
    slides: [],
    current: 0,
    lang: resolveInitialLang(),
    activePhotos: {}, // dayNum -> photo index
    lightbox: { open: false, photos: [], index: 0 },
    overviewOpen: false,
    coverMuted: true,
    toastTimer: null,
  };

  function resolveInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = (params.get('lang') || '').toLowerCase();
    if (q === 'zh' || q === 'jp' || q === 'th') return q;
    try {
      const saved = (localStorage.getItem(LANG_STORAGE_KEY) || '').toLowerCase();
      if (saved === 'zh' || saved === 'jp' || saved === 'th') return saved;
    } catch (_) {}
    return 'zh';
  }

  function persistLang(lang) {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch (_) {}
    const url = new URL(window.location.href);
    url.searchParams.set('lang', lang);
    window.history.replaceState(null, '', url.toString());
  }

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function t() {
    return UI[state.lang] || UI.zh;
  }

  function buildSlideModel(deck) {
    const slides = [{ id: 'cover', type: 'cover', theme: 'dark' }];
    slides.push({ id: 'blueprint', type: 'blueprint', theme: 'light' });
    (deck.chapters || []).forEach((ch) => {
      slides.push({
        id: `day-${ch.day}`,
        type: 'chapter',
        theme: 'light',
        day: ch.day,
        chapter: ch,
      });
    });
    slides.push({ id: 'curated', type: 'curated', theme: 'light' });
    slides.push({ id: 'radar', type: 'radar', theme: 'light' });
    slides.push({ id: 'finale', type: 'finale', theme: 'dark' });
    return slides;
  }

  function resolveInitialSlide(slides) {
    const hash = (window.location.hash || '').replace(/^#/, '').trim();
    if (!hash) return 0;
    const mSlide = hash.match(/^slide-(\d+)$/i);
    if (mSlide) {
      const idx = parseInt(mSlide[1], 10) - 1;
      if (idx >= 0 && idx < slides.length) return idx;
    }
    const mDay = hash.match(/^day-(\d+)$/i);
    if (mDay) {
      const d = parseInt(mDay[1], 10);
      const found = slides.findIndex((s) => s.type === 'chapter' && s.day === d);
      if (found >= 0) return found;
    }
    return 0;
  }

  function techoHref(extra) {
    const qs = new URLSearchParams({ id: state.deck?.character_id || 'dandan_01', skip: '1', lang: state.lang });
    if (extra) {
      Object.keys(extra).forEach((k) => qs.set(k, String(extra[k])));
    }
    return `./index.html?${qs.toString()}`;
  }

  function showToast(msg) {
    const el = document.getElementById('deck-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => el.classList.remove('is-show'), 2200);
  }

  function updateChrome() {
    const tr = t();
    document.documentElement.lang = tr.htmlLang;
    document.title = tr.pageTitle;

    const slide = state.slides[state.current] || { theme: 'light' };
    document.body.setAttribute('data-theme', slide.theme);

    const total = state.slides.length || 1;
    const numStr = `${String(state.current + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    const counterEl = document.getElementById('slide-counter');
    if (counterEl) counterEl.textContent = numStr;

    const fillEl = document.getElementById('deck-progress-fill');
    if (fillEl) fillEl.style.width = `${((state.current + 1) / total) * 100}%`;

    const brandEl = document.getElementById('brand-title');
    if (brandEl) brandEl.textContent = tr.brand;
    const gridLbl = document.getElementById('lbl-grid-btn');
    if (gridLbl) gridLbl.textContent = tr.gridBtn;
    const techoLbl = document.getElementById('lbl-techo-link');
    if (techoLbl) techoLbl.textContent = tr.techoLink;
    const techoLink = document.getElementById('link-open-techo');
    if (techoLink) techoLink.setAttribute('href', techoHref());

    const prevLbl = document.getElementById('lbl-prev');
    if (prevLbl) prevLbl.textContent = tr.prev;
    const nextLbl = document.getElementById('lbl-next');
    if (nextLbl) nextLbl.textContent = tr.next;

    const prevBtn = document.getElementById('btn-prev-slide');
    const nextBtn = document.getElementById('btn-next-slide');
    if (prevBtn) prevBtn.disabled = state.current <= 0;
    if (nextBtn) nextBtn.disabled = state.current >= total - 1;

    document.querySelectorAll('#lang-pills .lang-pill').forEach((btn) => {
      const isCur = btn.dataset.lang === state.lang;
      btn.classList.toggle('is-active', isCur);
      btn.setAttribute('aria-pressed', isCur ? 'true' : 'false');
    });

    // Bottom dots
    const strip = document.getElementById('nav-center-strip');
    if (strip) {
      strip.innerHTML = state.slides
        .map((s, idx) => {
          const active = idx === state.current ? 'is-active' : '';
          return `<button type="button" class="nav-dot ${active}" data-goto="${idx}" role="tab" aria-selected="${idx === state.current}" aria-label="Slide ${idx + 1}"></button>`;
        })
        .join('');
    }
  }

  function renderCoverSlide() {
    const d = state.deck;
    const tr = t();
    const st = d.stats || {};
    const media = d.cover_media || {};
    const muteLabel = state.coverMuted ? tr.muteOn : tr.muteOff;

    return `
      <section class="slide-frame" aria-label="Cover Slide">
        <div class="cover-grid">
          <div class="cover-reel-shell">
            <video
              class="cover-reel-video"
              id="cover-reel-video"
              src="${esc(media.video_src || './assets/media/xinjiang-cover-v2.mp4')}"
              poster="${esc(media.poster_src || '')}"
              autoplay
              loop
              playsinline
              ${state.coverMuted ? 'muted' : ''}
            ></video>
            <div class="cover-reel-controls">
              <button type="button" class="reel-pill" id="btn-toggle-mute">
                <span>${state.coverMuted ? '🔇' : '🔊'}</span>
                <span>${esc(muteLabel)}</span>
              </button>
              <span class="reel-pill" style="pointer-events:none;">9:16 REEL · 15s</span>
            </div>
          </div>

          <div class="cover-copy">
            <p class="slide-eyebrow">${esc(tr.coverEyebrow)}</p>
            <div class="cover-live-pill">
              <span class="live-pulse" aria-hidden="true"></span>
              <span>${esc(tr.coverLive(st.published_days || 9, st.total_days || 12))}</span>
            </div>
            <h1 class="cover-title">${esc(tr.coverTitle)}</h1>
            <p class="cover-hook">${esc(tr.coverHook)}</p>

            <div class="cover-metrics-row">
              <div class="cover-metric-chip">
                <strong>${st.published_days || 9}/${st.total_days || 12}</strong>
                <span>${esc(tr.mDays)}</span>
              </div>
              <div class="cover-metric-chip">
                <strong>${st.total_photos || 54}</strong>
                <span>${esc(tr.mPhotos)}</span>
              </div>
              <div class="cover-metric-chip">
                <strong>${st.total_cities || 9}</strong>
                <span>${esc(tr.mCities)}</span>
              </div>
              <div class="cover-metric-chip">
                <strong>${st.total_pitfalls || 47}</strong>
                <span>${esc(tr.mPitfalls)}</span>
              </div>
            </div>

            <div class="cover-actions">
              <button type="button" class="btn-primary-gold" id="btn-start-deck">
                <span>▶</span>
                <span>${esc(tr.ctaStart)}</span>
              </button>
              <a class="btn-ghost-dark" href="${esc(techoHref())}">
                <span>📓</span>
                <span>${esc(tr.ctaTecho)}</span>
              </a>
            </div>

            <p class="cover-sync-footnote">
              <span>⚡</span>
              <span>${esc(tr.syncFoot(d.generated_at_bkk || d.source_updated_date || ''))}</span>
            </p>
          </div>
        </div>
      </section>
    `;
  }

  function renderBlueprintSlide() {
    const d = state.deck;
    const tr = t();
    const st = d.stats || {};
    const lang = state.lang;

    const tiles = (d.roadmap || [])
      .map((item) => {
        const pub = !!item.published;
        const city = (item.short_label && item.short_label[lang]) || `Day ${item.day}`;
        const route = (item.route && item.route[lang]) || '';
        const statusTxt = pub ? tr.stPublished : tr.stUpcoming;
        const targetIdx = pub ? state.slides.findIndex((s) => s.type === 'chapter' && s.day === item.day) : -1;
        return `
          <button
            type="button"
            class="roadmap-tile ${pub ? '' : 'is-upcoming'}"
            ${pub && targetIdx >= 0 ? `data-goto="${targetIdx}"` : 'disabled'}
          >
            <div class="rm-top">
              <span class="rm-day">DAY ${String(item.day).padStart(2, '0')} · ${esc((item.date || '').slice(5))}</span>
              <span class="rm-status">${esc(statusTxt)}</span>
            </div>
            <div class="rm-city">${esc(city)}</div>
            <div class="rm-route">${esc(route)}</div>
          </button>
        `;
      })
      .join('');

    return `
      <section class="slide-frame" aria-label="Route Blueprint">
        <div class="blueprint-head">
          <div>
            <p class="slide-eyebrow">${esc(tr.bpEyebrow)}</p>
            <h2 class="slide-title">${esc(tr.bpTitle)}</h2>
            <p class="slide-subtitle">${esc(tr.bpSub)}</p>
          </div>
        </div>

        <div class="kpi-strip">
          <div class="kpi-card">
            <div class="kpi-val">${String(st.published_days || 0).padStart(2, '0')} / ${st.total_days || 12}</div>
            <div class="kpi-label">${esc(tr.kpiDays)}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-val">${st.total_photos || 0}</div>
            <div class="kpi-label">${esc(tr.kpiPhotos)}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-val">${st.total_records || 0}</div>
            <div class="kpi-label">${esc(tr.kpiRecords)}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-val kpi-val--warn">${st.high_pitfalls || 0} / ${st.total_pitfalls || 0}</div>
            <div class="kpi-label">${esc(tr.kpiPitfalls)}</div>
          </div>
        </div>

        <div class="roadmap-grid">${tiles}</div>
      </section>
    `;
  }

  function renderChapterSlide(ch) {
    const tr = t();
    const lang = state.lang;
    const copy = (ch.copy && ch.copy[lang]) || (ch.copy && ch.copy.zh) || {};
    const photos = ch.photos || [];
    const activeIdx =
      typeof state.activePhotos[ch.day] === 'number'
        ? state.activePhotos[ch.day]
        : Math.min(ch.hero_index || 0, Math.max(0, photos.length - 1));
    const curPhoto = photos[activeIdx] || photos[0] || { src: '', caption: {} };
    const curCaption = (curPhoto.caption && (curPhoto.caption[lang] || curPhoto.caption.zh)) || '';

    const thumbsHtml = photos
      .map((ph, idx) => {
        const cap = (ph.caption && (ph.caption[lang] || ph.caption.zh)) || `Day ${ch.day} #${idx + 1}`;
        return `
          <button
            type="button"
            class="thumb-btn ${idx === activeIdx ? 'is-active' : ''}"
            data-photo-idx="${idx}"
            data-photo-day="${ch.day}"
            aria-label="${esc(cap)}"
          >
            <img src="${esc(ph.src)}" alt="${esc(cap)}" loading="lazy" />
          </button>
        `;
      })
      .join('');

    return `
      <section class="slide-frame" aria-label="Day ${ch.day} Chapter">
        <div class="chapter-grid">
          <div class="chapter-media-col">
            <div class="hero-photo-frame" id="chapter-hero-trigger" data-photo-day="${ch.day}" data-photo-idx="${activeIdx}" role="button" tabindex="0" aria-label="${esc(tr.zoomHint)}">
              <img class="hero-photo-img" id="chapter-hero-img" src="${esc(curPhoto.src)}" alt="${esc(curCaption)}" />
              <div class="hero-photo-badges">
                <span class="photo-count-pill" id="chapter-photo-count">${String(activeIdx + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}</span>
                <span class="zoom-hint-pill">⤢ ${esc(tr.zoomHint)}</span>
              </div>
            </div>
            <p class="hero-caption-bar" id="chapter-hero-caption">${esc(curCaption)}</p>
            <div class="thumb-strip" role="list">${thumbsHtml}</div>
          </div>

          <div class="chapter-copy-col">
            <p class="slide-eyebrow">${esc(tr.chEyebrow(ch.day, ch.date || ''))}</p>
            <h2 class="slide-title">${esc(copy.headline || `Day ${ch.day}`)}</h2>
            <div class="chapter-route-line">
              <span aria-hidden="true">📍</span>
              <span>${esc(copy.route || '')}</span>
            </div>
            <p class="chapter-lead">${esc(copy.lead || '')}</p>

            <div class="fact-cards-stack">
              <div class="fact-card">
                <div class="fact-card-label">${esc(tr.lblHighlights)}</div>
                <p class="fact-card-body">${esc(copy.highlights || '')}</p>
              </div>
              <div class="fact-card">
                <div class="fact-card-label">${esc(tr.lblFoodStay)}</div>
                <p class="fact-card-body">${esc(copy.food_stay || '')}</p>
              </div>
              <div class="fact-card fact-card--tip">
                <div class="fact-card-label">${esc(tr.lblTip)}</div>
                <p class="fact-card-body">${esc(copy.tip || '')}</p>
              </div>
            </div>

            <div class="chapter-footer-row">
              <a class="btn-primary-pine" href="${esc(techoHref({ day: ch.day }))}">
                <span>📓</span>
                <span>${esc(tr.btnReadDay(ch.day))}</span>
              </a>
              <span class="chapter-meta-pill">${esc(tr.chMeta(ch.db_count || 0, ch.pitfall_count || 0))}</span>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderCuratedSlide() {
    const d = state.deck;
    const tr = t();
    const lang = state.lang;

    const staysHtml = (d.featured_stays || [])
      .map((s) => {
        return `
          <article class="curated-item">
            <div class="curated-item-head">
              <span class="curated-tag">Day ${s.day} · ${esc((s.city && s.city[lang]) || '')}</span>
              <span class="curated-price">${esc((s.price && s.price[lang]) || '')}</span>
            </div>
            <h4 class="curated-name">${esc((s.name && s.name[lang]) || '')}</h4>
            <p class="curated-desc">${esc((s.note && s.note[lang]) || '')}</p>
          </article>
        `;
      })
      .join('');

    const eatsHtml = (d.featured_eats || [])
      .map((e) => {
        return `
          <article class="curated-item">
            <div class="curated-item-head">
              <span class="curated-tag">Day ${e.day} · ${esc((e.city && e.city[lang]) || '')}</span>
              <span class="curated-price">${esc((e.price && e.price[lang]) || '')}</span>
            </div>
            <h4 class="curated-name">${esc((e.name && e.name[lang]) || '')}</h4>
            <p class="curated-desc">${esc((e.dish && e.dish[lang]) || '')}</p>
          </article>
        `;
      })
      .join('');

    return `
      <section class="slide-frame" aria-label="Curated Stays and Eats">
        <p class="slide-eyebrow">${esc(tr.curatedEyebrow)}</p>
        <h2 class="slide-title">${esc(tr.curatedTitle)}</h2>
        <p class="slide-subtitle">${esc(tr.curatedSub)}</p>

        <div class="duo-columns">
          <div class="duo-panel">
            <h3 class="duo-panel-title">${esc(tr.staysTitle)}</h3>
            <div class="curated-list">${staysHtml}</div>
          </div>
          <div class="duo-panel">
            <h3 class="duo-panel-title">${esc(tr.eatsTitle)}</h3>
            <div class="curated-list">${eatsHtml}</div>
          </div>
        </div>
      </section>
    `;
  }

  function renderRadarSlide() {
    const d = state.deck;
    const tr = t();
    const st = d.stats || {};
    const lang = state.lang;

    const cardsHtml = (d.high_pitfalls || [])
      .map((p) => {
        return `
          <article class="pitfall-card">
            <div class="pitfall-top">
              <span class="pitfall-day">⚠ DAY ${String(p.day).padStart(2, '0')} · HIGH RISK</span>
              <span class="pitfall-city">${esc((p.city && p.city[lang]) || '')}</span>
            </div>
            <h3 class="pitfall-title">${esc((p.title && p.title[lang]) || '')}</h3>
            <p class="pitfall-warn">${esc((p.warning && p.warning[lang]) || '')}</p>
          </article>
        `;
      })
      .join('');

    return `
      <section class="slide-frame" aria-label="Winter Pitfalls Radar">
        <div class="radar-head">
          <div>
            <p class="slide-eyebrow">${esc(tr.radarEyebrow)}</p>
            <h2 class="slide-title">${esc(tr.radarTitle)}</h2>
            <p class="slide-subtitle">${esc(tr.radarSub)}</p>
          </div>
          <span class="radar-badge">${esc(tr.radarBadge(st.high_pitfalls || 0, st.total_pitfalls || 0))}</span>
        </div>

        <div class="pitfalls-grid">${cardsHtml}</div>

        <div class="radar-footer">
          <a class="btn-primary-pine" href="${esc(techoHref({ view: 'travel-db', pitfall: '1' }))}">
            <span>🧭</span>
            <span>${esc(tr.btnOpenDb)}</span>
          </a>
        </div>
      </section>
    `;
  }

  function renderFinaleSlide() {
    const d = state.deck;
    const tr = t();
    const lang = state.lang;
    const upcoming = (d.roadmap || []).filter((r) => !r.published);

    const upcomingHtml = upcoming
      .map((u) => {
        return `
          <div class="upcoming-card">
            <div class="upcoming-day">DAY ${String(u.day).padStart(2, '0')} · ${esc(u.date || '')}</div>
            <div class="upcoming-city">${esc((u.short_label && u.short_label[lang]) || '')}</div>
            <div class="upcoming-route">${esc((u.route && u.route[lang]) || '')}</div>
          </div>
        `;
      })
      .join('');

    return `
      <section class="slide-frame" aria-label="Finale and Live-Sync Pipeline">
        <div class="finale-wrap">
          <div class="finale-hero">
            <p class="slide-eyebrow" style="justify-content:center;">${esc(tr.finEyebrow)}</p>
            <h2 class="slide-title">${esc(tr.finTitle)}</h2>
            <p class="slide-subtitle">${esc(tr.finSub)}</p>
          </div>

          ${upcoming.length ? `<div class="upcoming-strip">${upcomingHtml}</div>` : ''}

          <div class="pipeline-box">
            <div class="pipeline-label">
              <span>⚡ ${esc(tr.pipeHeader)}</span>
              <span>SYNC: ${esc(d.generated_at_bkk || '')}</span>
            </div>
            <div class="pipeline-steps">
              <div class="pipe-node">
                <div class="pipe-num">STAGE 01 · SOURCE</div>
                <h3 class="pipe-title">${esc(tr.pipe1Title)}</h3>
                <p class="pipe-desc">${esc(tr.pipe1Desc)}</p>
              </div>
              <div class="pipe-node">
                <div class="pipe-num">STAGE 02 · TECHO APP</div>
                <h3 class="pipe-title">${esc(tr.pipe2Title)}</h3>
                <p class="pipe-desc">${esc(tr.pipe2Desc)}</p>
              </div>
              <div class="pipe-node">
                <div class="pipe-num">STAGE 03 · PRESENTATION</div>
                <h3 class="pipe-title">${esc(tr.pipe3Title)}</h3>
                <p class="pipe-desc">${esc(tr.pipe3Desc)}</p>
              </div>
            </div>
          </div>

          <div class="finale-actions">
            <button type="button" class="btn-primary-gold" id="btn-copy-share">
              <span>🔗</span>
              <span>${esc(tr.btnCopyLink)}</span>
            </button>
            <a class="btn-ghost-dark" href="${esc(techoHref())}">
              <span>📓</span>
              <span>${esc(tr.ctaTecho)}</span>
            </a>
            <button type="button" class="btn-ghost-dark" data-goto="0">
              <span>↺</span>
              <span>${esc(tr.btnRestart)}</span>
            </button>
          </div>
        </div>
      </section>
    `;
  }

  function renderCurrentSlide() {
    const viewport = document.getElementById('deck-viewport');
    if (!viewport || !state.deck) return;
    const slide = state.slides[state.current];
    if (!slide) return;

    let html = '';
    if (slide.type === 'cover') html = renderCoverSlide();
    else if (slide.type === 'blueprint') html = renderBlueprintSlide();
    else if (slide.type === 'chapter') html = renderChapterSlide(slide.chapter);
    else if (slide.type === 'curated') html = renderCuratedSlide();
    else if (slide.type === 'radar') html = renderRadarSlide();
    else html = renderFinaleSlide();

    viewport.innerHTML = html;
    updateChrome();
    bindSlideEvents();

    // Update URL hash cleanly without pushing noisy history stack
    const hashTarget = `#slide-${state.current + 1}`;
    if (window.location.hash !== hashTarget) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hashTarget}`);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function bindSlideEvents() {
    const startBtn = document.getElementById('btn-start-deck');
    if (startBtn) startBtn.addEventListener('click', () => goTo(1));

    const muteBtn = document.getElementById('btn-toggle-mute');
    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        state.coverMuted = !state.coverMuted;
        const vid = document.getElementById('cover-reel-video');
        if (vid) {
          vid.muted = state.coverMuted;
          vid.play().catch(() => {});
        }
        renderCurrentSlide();
      });
    }

    const copyBtn = document.getElementById('btn-copy-share');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const shareUrl = `${window.location.origin}${window.location.pathname}?lang=${state.lang}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl).then(
            () => showToast(t().toastCopied),
            () => showToast(shareUrl)
          );
        } else {
          showToast(shareUrl);
        }
      });
    }

    // Chapter thumbnail switching
    document.querySelectorAll('.thumb-btn[data-photo-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const day = parseInt(btn.dataset.photoDay, 10);
        const idx = parseInt(btn.dataset.photoIdx, 10);
        state.activePhotos[day] = idx;
        renderCurrentSlide();
      });
    });

    // Hero photo Lightbox trigger
    const heroTrig = document.getElementById('chapter-hero-trigger');
    if (heroTrig) {
      const openHeroLb = () => {
        const day = parseInt(heroTrig.dataset.photoDay, 10);
        const idx = parseInt(heroTrig.dataset.photoIdx, 10);
        const ch = (state.deck.chapters || []).find((c) => c.day === day);
        if (ch && ch.photos && ch.photos.length) {
          openLightbox(ch.photos, idx);
        }
      };
      heroTrig.addEventListener('click', openHeroLb);
      heroTrig.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openHeroLb();
        }
      });
    }

    // Direct goto buttons inside slides (Roadmap tiles / Restart)
    document.querySelectorAll('#deck-viewport [data-goto]').forEach((el) => {
      el.addEventListener('click', () => {
        const target = parseInt(el.dataset.goto, 10);
        if (!Number.isNaN(target)) goTo(target);
      });
    });
  }

  function goTo(index) {
    const clamped = Math.max(0, Math.min(state.slides.length - 1, index));
    if (clamped === state.current && document.querySelector('#deck-viewport .slide-frame')) return;
    state.current = clamped;
    renderCurrentSlide();
  }

  function openOverview() {
    const modal = document.getElementById('overview-modal');
    const grid = document.getElementById('overview-grid');
    const titleEl = document.getElementById('overview-modal-title');
    const eyeEl = document.getElementById('overview-modal-eyebrow');
    if (!modal || !grid) return;

    const tr = t();
    const lang = state.lang;
    if (titleEl) titleEl.textContent = tr.overviewTitle;
    if (eyeEl) eyeEl.textContent = tr.overviewEyebrow;

    const poster = (state.deck.cover_media && state.deck.cover_media.poster_src) || '';

    grid.innerHTML = state.slides
      .map((s, idx) => {
        let thumb = poster;
        let act = 'ACT';
        let label = '';
        if (s.type === 'cover') {
          act = 'ACT I';
          label = tr.ovCover;
        } else if (s.type === 'blueprint') {
          act = 'ACT II';
          label = tr.ovBlueprint;
          const ch1 = state.deck.chapters && state.deck.chapters[0];
          if (ch1 && ch1.photos && ch1.photos[0]) thumb = ch1.photos[0].src;
        } else if (s.type === 'chapter') {
          act = `DAY ${String(s.day).padStart(2, '0')}`;
          const c = s.chapter;
          const cp = (c.copy && (c.copy[lang] || c.copy.zh)) || {};
          label = cp.headline || `Day ${c.day}`;
          const ph = c.photos && (c.photos[c.hero_index || 0] || c.photos[0]);
          if (ph) thumb = ph.src;
        } else if (s.type === 'curated') {
          act = 'ACT IV';
          label = tr.ovCurated;
          const ch4 = state.deck.chapters && state.deck.chapters[3];
          if (ch4 && ch4.photos && ch4.photos[0]) thumb = ch4.photos[0].src;
        } else if (s.type === 'radar') {
          act = 'ACT IV';
          label = tr.ovRadar;
          const ch7 = state.deck.chapters && state.deck.chapters[6];
          if (ch7 && ch7.photos && ch7.photos[0]) thumb = ch7.photos[0].src;
        } else {
          act = 'ACT V';
          label = tr.ovFinale;
          const lastCh = state.deck.chapters && state.deck.chapters[state.deck.chapters.length - 1];
          if (lastCh && lastCh.photos && lastCh.photos[0]) thumb = lastCh.photos[0].src;
        }

        return `
          <button type="button" class="ov-card ${idx === state.current ? 'is-current' : ''}" data-ov-goto="${idx}">
            <div class="ov-thumb">
              <img src="${esc(thumb)}" alt="${esc(label)}" loading="lazy" />
              <span class="ov-thumb-badge">${String(idx + 1).padStart(2, '0')}</span>
            </div>
            <div class="ov-body">
              <div class="ov-act">${esc(act)}</div>
              <div class="ov-title">${esc(label)}</div>
            </div>
          </button>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-ov-goto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.ovGoto, 10);
        closeOverview();
        goTo(idx);
      });
    });

    state.overviewOpen = true;
    modal.hidden = false;
  }

  function closeOverview() {
    const modal = document.getElementById('overview-modal');
    state.overviewOpen = false;
    if (modal) modal.hidden = true;
  }

  function openLightbox(photos, index) {
    state.lightbox = { open: true, photos, index };
    renderLightbox();
    const el = document.getElementById('pres-lightbox');
    if (el) el.hidden = false;
  }

  function closeLightbox() {
    state.lightbox.open = false;
    const el = document.getElementById('pres-lightbox');
    if (el) el.hidden = true;
  }

  function renderLightbox() {
    const { photos, index } = state.lightbox;
    if (!photos || !photos.length) return;
    const safeIdx = ((index % photos.length) + photos.length) % photos.length;
    state.lightbox.index = safeIdx;
    const ph = photos[safeIdx];
    const cap = (ph.caption && (ph.caption[state.lang] || ph.caption.zh)) || '';

    const imgEl = document.getElementById('lb-img');
    const countEl = document.getElementById('lb-count');
    const capEl = document.getElementById('lb-caption');
    if (imgEl) {
      imgEl.src = ph.src;
      imgEl.alt = cap;
    }
    if (countEl) {
      countEl.textContent = `${String(safeIdx + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;
    }
    if (capEl) capEl.textContent = cap;
  }

  function stepLightbox(delta) {
    if (!state.lightbox.open) return;
    state.lightbox.index += delta;
    renderLightbox();
  }

  function bindGlobalControls() {
    document.getElementById('btn-brand-home')?.addEventListener('click', () => goTo(0));
    document.getElementById('btn-prev-slide')?.addEventListener('click', () => goTo(state.current - 1));
    document.getElementById('btn-next-slide')?.addEventListener('click', () => goTo(state.current + 1));

    document.getElementById('nav-center-strip')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-goto]');
      if (!btn) return;
      const idx = parseInt(btn.dataset.goto, 10);
      if (!Number.isNaN(idx)) goTo(idx);
    });

    document.getElementById('lang-pills')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.lang-pill[data-lang]');
      if (!btn) return;
      const nextLang = btn.dataset.lang;
      if (nextLang === state.lang) return;
      state.lang = nextLang;
      persistLang(nextLang);
      renderCurrentSlide();
      if (state.overviewOpen) openOverview();
      if (state.lightbox.open) renderLightbox();
    });

    document.getElementById('btn-grid-overview')?.addEventListener('click', () => {
      if (state.overviewOpen) closeOverview();
      else openOverview();
    });
    document.getElementById('btn-close-overview')?.addEventListener('click', closeOverview);
    document.getElementById('overview-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'overview-modal') closeOverview();
    });

    document.getElementById('btn-fullscreen')?.addEventListener('click', toggleFullscreen);

    document.getElementById('lb-close')?.addEventListener('click', closeLightbox);
    document.getElementById('lb-prev')?.addEventListener('click', () => stepLightbox(-1));
    document.getElementById('lb-next')?.addEventListener('click', () => stepLightbox(1));
    document.getElementById('pres-lightbox')?.addEventListener('click', (e) => {
      if (e.target.id === 'pres-lightbox') closeLightbox();
    });

    // Keyboard Keynote controls
    document.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

      if (e.key === 'Escape') {
        if (state.lightbox.open) {
          e.preventDefault();
          closeLightbox();
          return;
        }
        if (state.overviewOpen) {
          e.preventDefault();
          closeOverview();
          return;
        }
        return;
      }

      if (state.lightbox.open) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepLightbox(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepLightbox(-1);
        }
        return;
      }

      if (state.overviewOpen) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goTo(state.current + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goTo(state.current - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goTo(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goTo(state.slides.length - 1);
      } else if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        openOverview();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      }
    });

    // Hash navigation support (#slide-N / #day-N)
    window.addEventListener('hashchange', () => {
      if (!state.slides.length) return;
      const target = resolveInitialSlide(state.slides);
      if (target !== state.current) {
        state.current = target;
        renderCurrentSlide();
      }
    });

    // Touch horizontal swipe for mobile slides
    let touchStartX = 0;
    let touchStartY = 0;
    document.addEventListener(
      'touchstart',
      (e) => {
        if (!e.touches || !e.touches.length) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );
    document.addEventListener(
      'touchend',
      (e) => {
        if (state.overviewOpen || !e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.35) return;
        if (state.lightbox.open) {
          stepLightbox(dx < 0 ? 1 : -1);
        } else {
          goTo(state.current + (dx < 0 ? 1 : -1));
        }
      },
      { passive: true }
    );
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  async function init() {
    bindGlobalControls();
    try {
      const res = await fetch(DECK_URL, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      state.deck = await res.json();
      state.slides = buildSlideModel(state.deck);
      state.current = resolveInitialSlide(state.slides);
      renderCurrentSlide();
    } catch (err) {
      const vp = document.getElementById('deck-viewport');
      if (vp) {
        vp.innerHTML = `<div class="deck-loading"><p>無法載入簡報資料（${esc(err.message)}）</p></div>`;
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
