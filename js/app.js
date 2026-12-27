/**
 * app.js (v2.0)
 * Multi-Day Data-Driven Interactive Techo Renderer for 《蛋蛋ちゃん の 手帳・新疆篇》
 * Supports Day 5 (full Grok preservation + upgrades) through Day 12 -> Bangkok Arc,
 * Real-Time Nov 2 Birthday Growth Engine (15 -> 20 lock), 7-Point Facial Micro-Features,
 * Outdoor/Indoor Coat Toggle, Travel Stamp Passport, Secret Tips, Photo Lightbox,
 * and Portable Cross-Platform Cloud Sync Kit (Grok Bot / Gemini / Claude / Antigravity).
 */
(function () {
  'use strict';

  const I18N = {
    zh: {
      lang_name: '中文',
      char_studio_eyebrow: '01 · 永久人物 ID × 實時成長演進系統',
      char_studio_title: '蛋蛋ちゃん 漸進精修・實時成長與 Canon 防走樣鎖',
      perm_link_label: '永久主連結（升版／跨日永不變動）',
      preview_link_label: '版本／指定日預覽連結',
      copy_btn: '複製連結',
      rollback_v1_btn: '一鍵回滾 v1.0',
      add_rev_btn: '+ 新增改進版',
      test_fallback_btn: '測試破圖降級',
      export_json_btn: '匯出 JSON',
      import_json_btn: '匯入 JSON',
      reset_local_btn: '重置本機記錄',
      dna_section_title: 'LOCKED CANON DNA（嚴禁走樣紅線）',
      expr_section_title: '官方 6 格表情同步（點擊即時切換 Q 版表情）',
      diff_section_title: 'Before / After 版本欄位對比',
      outfit_card_title: '今日のコーデ · 實景穿搭＋室內外切換',
      closeup_title: '每日面部微特徵特寫成長檔（點擊放大檢視細節）',
      timeline_title: '今日のタイムライン',
      map_title: '行過嘅路',
      diary_title: '02 · 實景互動行程手記（含美食與實住評測）',
      tips_title: '寫俾 Chad & Nicha｜今日冬季實戰貼士',
      reflection_title: '今日の反省',
      footer_sync_label: '頁首／頁尾統一更新日期'
    },
    jp: {
      lang_name: '日本語',
      char_studio_eyebrow: '01 · 固定ID × リアルタイム成長システム',
      char_studio_title: '蛋蛋ちゃん 段階ブラッシュアップ＆公式DNAロック',
      perm_link_label: '永久固定リンク（更新しても不変）',
      preview_link_label: 'バージョン・日付プレビュー',
      copy_btn: 'コピー',
      rollback_v1_btn: 'v1.0へロールバック',
      add_rev_btn: '+ 改良版を追加',
      test_fallback_btn: '画像エラー退避テスト',
      export_json_btn: 'JSON書出',
      import_json_btn: 'JSON読込',
      reset_local_btn: '保存を初期化',
      dna_section_title: 'LOCKED CANON DNA（崩れ防止ルール）',
      expr_section_title: '公式6表情シート連動（クリックでミニキャラ切替）',
      diff_section_title: 'Before / After バージョン差分比較',
      outfit_card_title: '今日のコーデ · 屋外／室内モード切替',
      closeup_title: '毎日の顔パーツ微細成長ポートレート',
      timeline_title: '今日のタイムライン',
      map_title: '歩いたルート（行過嘅路）',
      diary_title: '02 · リアル写真＋AI合成ダイアリー',
      tips_title: 'Chad & Nicha への冬旅実践メモ',
      reflection_title: '今日の反省',
      footer_sync_label: 'ヘッダー・フッター統一更新日'
    },
    th: {
      lang_name: 'ไทย',
      char_studio_eyebrow: '01 · ระบบ ID ตัวละครถาวร & การเติบโตตามเวลาจริง',
      char_studio_title: 'DanDan ระบบล็อก Canon DNA และอัปเกรดรายละเอียดใบหน้า',
      perm_link_label: 'ลิงก์ถาวรหลัก (ไม่เปลี่ยนเมื่ออัปเวอร์ชัน)',
      preview_link_label: 'ลิงก์พรีวิวเวอร์ชันและวัน',
      copy_btn: 'คัดลอก',
      rollback_v1_btn: 'ย้อนกลับ v1.0',
      add_rev_btn: '+ เพิ่มเวอร์ชันใหม่',
      test_fallback_btn: 'ทดสอบรูปลิงก์เสีย',
      export_json_btn: 'ส่งออก JSON',
      import_json_btn: 'นำเข้า JSON',
      reset_local_btn: 'รีเซ็ตข้อมูลเครื่อง',
      dna_section_title: 'LOCKED CANON DNA (ห้ามเพี้ยนจากต้นฉบับ)',
      expr_section_title: 'สีหน้ามาตรฐาน 6 แบบ (คลิกเพื่อเปลี่ยนตัวจิบิ)',
      diff_section_title: 'เปรียบเทียบ Before / After ระหว่างเวอร์ชัน',
      outfit_card_title: 'ชุดวันนี้ (今日のコーデ) · สลับโหมดในร่ม/กลางแจ้ง',
      closeup_title: 'ภาพโคลสอัปรายละเอียดใบหน้าประจำวัน',
      timeline_title: 'ไทม์ไลน์วันนี้ (今日のタイムライン)',
      map_title: 'เส้นทางวันนี้ (行過嘅路)',
      diary_title: '02 · บันทึกการเดินทาง ภาพจริง อาหาร & รีวิวโรงแรม',
      tips_title: 'ทิปส์ฤดูหนาวสำหรับ Chad & Nicha',
      reflection_title: 'บันทึกทบทวนวันนี้ (今日の反省)',
      footer_sync_label: 'วันที่อัปเดตตรงกันทั้งหัวและท้ายหน้า'
    }
  };

  const state = {
    engine: null,
    daysIndex: null,
    routePlan: null,
    growthLog: null,
    dayCache: {},
    currentDayNum: 9,
    currentDayEntry: null,
    diary: null,
    lang: 'zh',
    diffBeforeId: 'v1.0',
    diffAfterId: null,
    selectedMilestoneAge: 15,
    indoorMode: false,
    roadmapOpen: false,
    coverCollapsed: false,
    coverMuted: true,
    coverPaused: false,
    coverRenderedState: null
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.zh[key] || key;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('app-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2900);
  }

  async function copyText(text, okMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(okMsg || '已複製到剪貼簿');
    } catch (_err) {
      showToast('請手動選取並複製');
    }
  }

  function openLightbox(src, caption) {
    const box = document.getElementById('photo-lightbox');
    const img = document.getElementById('lightbox-img');
    const cap = document.getElementById('lightbox-caption');
    if (!box || !img) return;
    img.src = src;
    img.alt = caption || 'DanDan Photo Preview';
    cap.textContent = caption || '';
    box.classList.add('is-open');
  }

  function timelineIconSvg(kind) {
    const stroke = '#2C302E';
    switch (kind) {
      case 'tea':
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"><path d="M4 10h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-5Z"/><path d="M17 11h2a2 2 0 0 1 0 4h-2"/><path d="M8 6c0-1 .8-1.5.8-2.5M12 6c0-1 .8-1.5.8-2.5"/></svg>`;
      case 'snow':
      case 'ice':
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/></svg>`;
      case 'noodle':
      case 'pot':
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"><path d="M4 12h16a8 8 0 0 1-16 0Z"/><path d="M8 8V5M12 8V4M16 8V5"/></svg>`;
      case 'walk':
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"><ellipse cx="9" cy="10" rx="2.5" ry="4"/><ellipse cx="15.5" cy="14" rx="2.5" ry="4"/></svg>`;
      case 'cup':
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"><path d="M7 8h10l-1.2 12H8.2L7 8Z"/><path d="M12 8 14 4"/></svg>`;
      case 'hotel':
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"><path d="M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7"/><path d="M3 14h18"/><circle cx="8" cy="9" r="2"/></svg>`;
      case 'moon':
      default:
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z"/></svg>`;
    }
  }

  function getTimelineDays() {
    return (state.daysIndex && (state.daysIndex.timeline_days || state.daysIndex.published_days)) || [];
  }

  function buildAwaitingDayStub(entry) {
    const routeInfo = (state.routePlan?.days || []).find((d) => d.day === entry.day) || {};
    return {
      day: entry.day,
      is_pilot: false,
      awaiting_grok_drop: true,
      meta: {
        book_badge: entry.badge,
        series_title: '蛋蛋ちゃん の 手帳・新疆篇（Day 1 起完整連續收錄）',
        headline: `Day ${entry.day}｜${routeInfo.route || entry.short_label}`,
        route_summary: routeInfo.route || entry.short_label,
        wake_sleep: '待 Grok Bot 蛋蛋補傳原稿後同步顯示作息與細節',
        weather: `${entry.date} (${entry.weekday}) · 北疆冬季`,
        stamp_month_day: entry.date ? `${Number(entry.date.slice(5, 7))}月/${entry.date.slice(8, 10)}` : `Day ${entry.day}`,
        stamp_place: entry.short_label,
        updated_date: state.daysIndex.updated_date || '2026-12-24',
        verified_date: state.daysIndex.verified_date || '2026-12-24',
        prev_book_label: '等待 Grok Bot 原稿收錄',
        disclaimer: '依 v3.2 閉環協議，Grok Bot 蛋蛋為唯一旅行手帳作者，Antigravity 絕不代寫。此頁保留 Day 1 起連續時間軸位置，一於 Google Drive `01_Grok_Daily_Techo_Drops/` 收到原稿即完整收錄！',
        tags: ['Day 1 起連續歸檔', '待 Grok Bot 原稿補傳', '絕不代寫紅線'],
        intro_bubble: `Day ${entry.day} 嘅原汁原味手記仲喺蛋蛋 Grok Bot 手上呀！只要一上載去 01_Grok_Daily_Techo_Drops/，呢頁就會即刻自動變成完整圖文手帳～ 而家可以先跳去 Day 5 睇已收錄原稿！`
      },
      route_info: routeInfo
    };
  }

  async function loadDayData(dayNum) {
    const timeline = getTimelineDays();
    const entry =
      timeline.find((d) => d.day === Number(dayNum)) ||
      timeline.find((d) => d.day === state.daysIndex.default_day) ||
      timeline[0];

    state.currentDayNum = entry.day;
    state.currentDayEntry = entry;
    state.indoorMode = false;

    if (entry.data_file) {
      if (!state.dayCache[entry.day]) {
        state.dayCache[entry.day] = await window.DanDanEngine.loadJsonResource(entry.data_file, `DAY_${entry.day}_DATA`);
      }
      state.diary = state.dayCache[entry.day];
    } else {
      state.diary = buildAwaitingDayStub(entry);
    }

    const params = new URLSearchParams(window.location.search);
    if (!params.get('rev') && entry.revision_id && state.engine.findRevision(entry.revision_id)) {
      state.engine.previewRevisionId = entry.revision_id === state.engine.data.active_revision_id ? null : entry.revision_id;
      state.diffAfterId = entry.revision_id;
    }
  }

  function renderLanguageSwitcher() {
    const container = document.getElementById('lang-switcher');
    if (!container) return;
    const langs = [
      { code: 'zh', label: '中文' },
      { code: 'jp', label: '日本語' },
      { code: 'th', label: 'ไทย' }
    ];
    container.innerHTML = `
      <span class="lang-label">語言・言語・ภาษา</span>
      ${langs
        .map(
          (item) => `
          <button type="button"
                  class="lang-btn ${state.lang === item.code ? 'is-active' : ''}"
                  data-lang="${item.code}"
                  aria-pressed="${state.lang === item.code}">
            ${esc(item.label)}
          </button>`
        )
        .join('')}
    `;
    container.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lang = btn.dataset.lang;
        renderAll();
      });
    });
  }

  function renderCoverHero() {
    const root = document.getElementById('cover-hero-root');
    if (!root || !state.daysIndex) return;

    const media = state.daysIndex.cover_media || {
      video_src: './assets/media/xinjiang-cover-v1.mp4',
      poster_src: './assets/grok-days/day08/xj8-01-sayram-blueice-selfie.jpg',
      title: '新疆冬季環線封面影片 v1（15 秒直式手帳 Reel）',
      grok_book1_url: 'https://sunny-ember-r4ad4r.pages.grok.bot/',
      grok_book2_url: 'https://2-day-5-6lc5.pages.grok.bot/',
      total_photos: 40
    };
    const timeline = getTimelineDays();
    const maxDay = timeline.reduce((mx, d) => Math.max(mx, Number(d.day || 0)), 1);
    const totalPhotos =
      typeof media.total_photos === 'number'
        ? media.total_photos
        : timeline.reduce((sum, d) => sum + Number(d.photo_count || 0), 0);
    const dbStats = state.travelDb?.stats || {};
    const desiredMode = state.coverCollapsed ? 'collapsed' : 'expanded';

    // Avoid recreating <video> when already rendered in the same expand/collapse mode
    if (state.coverRenderedState === desiredMode && root.children.length > 0) {
      return;
    }
    state.coverRenderedState = desiredMode;

    if (state.coverCollapsed) {
      root.innerHTML = `
        <div class="cover-hero-card cover-hero-card--collapsed">
          <div class="cover-collapsed-bar">
            <span><strong>🎬 《蛋蛋ちゃん の 手帳・新疆篇》</strong> · 封面影片（15s）· Day 1–${maxDay} · ${totalPhotos} 張實拍合成相</span>
            <button type="button" class="btn btn--sm btn--primary" id="btn-toggle-cover-hero">展開封面影片 ▼</button>
          </div>
        </div>
      `;
      document.getElementById('btn-toggle-cover-hero').addEventListener('click', () => {
        state.coverCollapsed = false;
        renderCoverHero();
      });
      return;
    }

    root.innerHTML = `
      <div class="cover-hero-card">
        <div class="cover-hero-grid">
          <div class="cover-reel-frame">
            <video id="cover-hero-video"
                   class="cover-reel-video"
                   src="${esc(media.video_src)}"
                   poster="${esc(media.poster_src)}"
                   autoplay
                   ${state.coverMuted ? 'muted' : ''}
                   loop
                   playsinline
                   preload="metadata"></video>
            <div class="cover-reel-badge">
              <span class="cover-reel-pill">🎬 新疆封面 Reel</span>
              <span class="cover-reel-pill">9:16</span>
            </div>
            <div class="cover-reel-controls">
              <button type="button" class="cover-reel-ctrl-btn" id="btn-cover-play">
                ${state.coverPaused ? '▶ 播放' : '⏸ 暫停'}
              </button>
              <button type="button" class="cover-reel-ctrl-btn" id="btn-cover-mute">
                ${state.coverMuted ? '🔇 開聲' : '🔊 靜音'}
              </button>
            </div>
          </div>

          <div class="cover-editorial-col">
            <div>
              <div class="cover-top-row">
                <div>
                  <div class="section-eyebrow">DANDAN_01 · XINJIANG WINTER TECHO 2027</div>
                  <h2 class="cover-title">《蛋蛋ちゃん の 手帳・新疆篇》</h2>
                </div>
                <button type="button" class="btn btn--sm" id="btn-toggle-cover-hero">收起封面 ▲</button>
              </div>
              <p class="cover-subtitle">
                2027-02-19 → 03-02 北疆＋伊犁 12 日冬季環線個人手帳網頁（永久主連結 <code>?id=dandan_01</code>）。完整整合 15 秒封面影片、Grok Bot 蛋蛋 Day 1–${maxDay} 原汁原味圖文與 9 城市實戰避雷旅遊庫。
              </p>
            </div>

            <div class="cover-kpi-grid">
              <div class="cover-kpi-chip">
                <div class="cover-kpi-num">Day 1–${maxDay}</div>
                <div class="cover-kpi-label">已收錄（12 日環線進度）</div>
              </div>
              <div class="cover-kpi-chip">
                <div class="cover-kpi-num">${totalPhotos} 張</div>
                <div class="cover-kpi-label">實景＋AI 合成相片全本地化</div>
              </div>
              <div class="cover-kpi-chip">
                <div class="cover-kpi-num">${dbStats.cities || 9} 城市 · ${dbStats.total_records || 0} 筆</div>
                <div class="cover-kpi-label">實名涉外酒店／餐廳／景點 DB</div>
              </div>
              <div class="cover-kpi-chip">
                <div class="cover-kpi-num cover-kpi-num--warn">${dbStats.pitfalls || 0} 項避雷</div>
                <div class="cover-kpi-label">含 ${dbStats.high_pitfalls || 0} 項停業／封路硬性高危</div>
              </div>
            </div>

            <div class="cover-actions-row">
              <button type="button" class="btn btn--sm btn--primary" data-cover-jump-day="${maxDay}">📖 睇最新 Day ${maxDay}（伊寧）</button>
              <button type="button" class="btn btn--sm" data-cover-jump-day="8">❄️ Day 8 賽里木湖藍冰</button>
              <button type="button" class="btn btn--sm btn--danger" id="btn-cover-open-pitfalls">⚠️ 開啟冬季避雷清單</button>
            </div>

            <div class="cover-sources-row">
              <span>原稿出處：</span>
              <a href="${esc(media.grok_book1_url)}" target="_blank" rel="noopener noreferrer">Grok 原版第 1 本 (Day 1–4) ↗</a>
              <a href="${esc(media.grok_book2_url)}" target="_blank" rel="noopener noreferrer">Grok 原版第 2 本 (Day 5–9) ↗</a>
              <a href="./assets/media/xinjiang-cover-v1.mp4" target="_blank" rel="noopener noreferrer">下載封面 MP4 ↗</a>
            </div>
          </div>
        </div>
      </div>
    `;

    const videoEl = document.getElementById('cover-hero-video');
    const playBtn = document.getElementById('btn-cover-play');
    const muteBtn = document.getElementById('btn-cover-mute');

    if (videoEl) {
      videoEl.muted = state.coverMuted;
      if (!state.coverPaused) {
        const p = videoEl.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else {
        videoEl.pause();
      }
    }

    if (playBtn && videoEl) {
      playBtn.addEventListener('click', () => {
        if (videoEl.paused) {
          videoEl.play().catch(() => {});
          state.coverPaused = false;
          playBtn.textContent = '⏸ 暫停';
        } else {
          videoEl.pause();
          state.coverPaused = true;
          playBtn.textContent = '▶ 播放';
        }
      });
    }

    if (muteBtn && videoEl) {
      muteBtn.addEventListener('click', () => {
        state.coverMuted = !state.coverMuted;
        videoEl.muted = state.coverMuted;
        if (!state.coverMuted && videoEl.paused) {
          videoEl.play().catch(() => {});
          state.coverPaused = false;
          if (playBtn) playBtn.textContent = '⏸ 暫停';
        }
        muteBtn.textContent = state.coverMuted ? '🔇 開聲' : '🔊 靜音';
      });
    }

    document.getElementById('btn-toggle-cover-hero').addEventListener('click', () => {
      state.coverCollapsed = true;
      renderCoverHero();
    });

    root.querySelectorAll('[data-cover-jump-day]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const td = Number(btn.dataset.coverJumpDay);
        state.viewMode = 'diary';
        await loadDayData(td);
        state.engine.updateBrowserUrl({ day: td, includeRev: false });
        renderAll();
        document.getElementById('diary-sheet-root')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    document.getElementById('btn-cover-open-pitfalls').addEventListener('click', () => {
      state.viewMode = 'travel-db';
      state.dbPitfallOnly = true;
      state.dbPitfallHighOnly = false;
      state.dbCity = 'all';
      state.dbCategory = 'all';
      renderViewModeBar();
      renderTravelDatabase();
      document.getElementById('travel-db-root')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function renderMultiDayNavigator() {
    const root = document.getElementById('day-nav-root');
    if (!root || !state.daysIndex || !state.routePlan) return;

    const timelineDays = getTimelineDays();
    const grokArchivedCount = timelineDays.filter((d) => d.status === 'published' && !d.is_pilot).length;
    const pilotCount = timelineDays.filter((d) => d.is_pilot).length;
    const stampsCount = Object.keys(state.engine.collectedStamps || {}).length;
    const countSummary = pilotCount
      ? `${grokArchivedCount} 篇實錄＋${pilotCount} 試演繹`
      : `${grokArchivedCount} 篇 Grok 原稿`;

    root.innerHTML = `
      <div class="day-nav-card">
        <div class="day-tabs-row">
          ${timelineDays
            .map((d) => {
              const cls = [
                'day-tab-btn',
                d.day === state.currentDayNum ? 'is-active' : '',
                d.status === 'awaiting_grok_drop' ? 'is-awaiting' : '',
                d.is_pilot ? 'is-pilot' : ''
              ]
                .filter(Boolean)
                .join(' ');
              const verTag = d.content_version ? ` ${d.content_version}` : '';
              const subText = d.is_pilot
                ? `${d.short_label} · 試演繹`
                : d.status === 'awaiting_grok_drop'
                ? `${d.short_label} · 待補傳`
                : `${d.short_label} · 原稿${verTag}`;
              return `
              <button type="button"
                      class="${cls}"
                      data-switch-day="${d.day}">
                <span>${esc(d.badge)}</span>
                <span class="day-tab-sub">${esc(subText)}</span>
              </button>`;
            })
            .join('')}
          <button type="button" class="btn btn--sm" id="btn-toggle-roadmap">
            ${state.roadmapOpen ? '收起' : '展開'} Day 1–12 總進度 (${esc(countSummary)})
          </button>
          <span class="status-badge status-badge--mustard" id="passport-stamp-count">集章護照 ${stampsCount}/12</span>
        </div>

        <div class="roadmap-summary-bar">
          <span><strong>v4.3 不可篡改原稿歸檔</strong>：Day 1–${grokArchivedCount} 全數收錄 <strong>Grok Bot 蛋蛋</strong>實寫原文（SHA-256 鎖定・絕不代寫）</span>
          <span>${pilotCount ? '尚有試演繹待覆蓋' : 'Day 6 試演繹已徹底清場覆蓋 · 0 試演繹殘留'}</span>
        </div>

        ${
          state.roadmapOpen
            ? `
          <div class="roadmap-grid">
            ${state.routePlan.days
              .map((d) => {
                const isPub = d.status === 'published' && !d.is_pilot;
                const isPilot = d.status === 'pilot_demo' || Boolean(d.is_pilot);
                const isCur = d.day === state.currentDayNum;
                const canJump = timelineDays.some((td) => td.day === d.day);
                const badgeClass = isCur
                  ? 'status-badge--moss'
                  : isPub
                  ? 'status-badge--mist'
                  : isPilot
                  ? 'status-badge--mustard'
                  : '';
                const statusText = isCur
                  ? '正在閱讀'
                  : isPub
                  ? `Grok 原稿 ${d.content_version || 'r1'}`
                  : isPilot
                  ? '臨時試演繹 · 待覆蓋'
                  : '等待 Grok Bot 原稿';
                return `
                  <div class="roadmap-item ${isPub || isPilot ? 'is-published' : ''} ${isCur ? 'is-current' : ''}" ${canJump ? `data-jump-day="${d.day}" style="cursor:pointer;"` : ''}>
                    <div class="roadmap-item-head">
                      <span>Day ${d.day} · ${esc(d.date.slice(5))} (${esc(d.weekday)})</span>
                      <span class="status-badge ${badgeClass}">${esc(statusText)}</span>
                    </div>
                    <div style="font-weight:700;color:var(--ink-charcoal);margin-bottom:2px;">${esc(d.route)}</div>
                    <div style="color:var(--ink-muted);font-size:0.73rem;">住：${esc(d.stay)}</div>
                  </div>`;
              })
              .join('')}
          </div>`
            : ''
        }
      </div>
    `;

    root.querySelectorAll('[data-switch-day], [data-jump-day]').forEach((el) => {
      el.addEventListener('click', async () => {
        const targetDay = Number(el.dataset.switchDay || el.dataset.jumpDay);
        if (targetDay === state.currentDayNum) return;
        await loadDayData(targetDay);
        state.engine.updateBrowserUrl({ day: targetDay, includeRev: false });
        renderAll();
        showToast(`已切換至 Day ${targetDay}（永久主連結 ?id=dandan_01 不變）`);
      });
    });

    document.getElementById('btn-toggle-roadmap').addEventListener('click', () => {
      state.roadmapOpen = !state.roadmapOpen;
      renderMultiDayNavigator();
    });
  }

  function renderInlineMd(str) {
    let s = esc(str || '');
    // Markdown links [label](https://...)
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    // Inline code
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    // Bold
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // Strikethrough
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    // Bare URLs not already inside href=""
    s = s.replace(/(^|[\s（(：:—\-])((?:https?:\/\/)[^\s<）)]+)/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>');
    return s;
  }

  function renderHeader() {
    const m = state.diary.meta;
    const engine = state.engine;
    const curRev = engine.getCurrentRevision();
    const dna = engine.data.immutable_dna;
    const isStamped = Boolean(engine.collectedStamps[`day_${state.currentDayNum}`]);
    const isPilot = Boolean(state.diary.is_pilot);
    const verLabel = state.diary.content_version ? ` · ${state.diary.content_version}` : '';

    const bookTab = document.getElementById('book-tab');
    if (bookTab) bookTab.textContent = m.book_badge;

    const prevBook = document.getElementById('prev-book-chip');
    if (prevBook) prevBook.textContent = `${m.prev_book_label} · ${dna.id}`;

    const headerDate = document.getElementById('header-date-sync');
    if (headerDate) {
      headerDate.textContent = `更新 ${m.updated_date} · 查證 ${m.verified_date}`;
    }

    const pilotBannerHtml = isPilot
      ? `<div class="pilot-demo-banner" id="pilot-demo-banner" role="note">${esc(
          state.diary.pilot_banner ||
            '🧪 臨時試演繹示範（is_pilot: true）｜收到 Grok Bot 蛋蛋真實 Day 6 後將徹底清除並完整覆蓋。'
        )}</div>`
      : '';

    const sourceBadgeHtml = state.diary.awaiting_grok_drop
      ? '<span class="status-badge status-badge--mist">待 Grok Bot 原稿</span>'
      : isPilot
      ? '<span class="status-badge status-badge--mustard">臨時試演繹 · is_pilot</span>'
      : `<span class="status-badge status-badge--moss">✓ Grok Bot 原稿${esc(verLabel)}</span>`;

    const introBubbleHtml = m.intro_bubble
      ? `
      <div class="intro-speech">
        <div class="mini-avatar-wrap">
          ${window.DanDanChibi.renderMiniAvatar(dna, curRev, state.engine.selectedExpressionId)}
        </div>
        <p>${esc(m.intro_bubble)}</p>
      </div>`
      : '';

    const introBulletsHtml =
      !m.intro_bubble && m.intro_bullets && m.intro_bullets.length
        ? `<div class="intro-speech" style="align-items:flex-start;">
             <div class="mini-avatar-wrap">
               ${window.DanDanChibi.renderMiniAvatar(dna, curRev, state.engine.selectedExpressionId)}
             </div>
             <div class="md-prose" style="flex:1 1 0;min-width:0;font-size:0.82rem;">
               <ul style="margin:0;padding-left:16px;">
                 ${m.intro_bullets.map((b) => `<li>${renderInlineMd(b)}</li>`).join('')}
               </ul>
             </div>
           </div>`
        : '';

    document.getElementById('header-root').innerHTML = `
      ${pilotBannerHtml}
      <div class="techo-header">
        <div class="header-main">
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
            <div class="series-pill" style="margin-bottom:0;">${esc(m.series_title)}</div>
            ${sourceBadgeHtml}
          </div>
          <h1 class="hero-title">${esc(m.headline)}</h1>
          <div class="hero-meta-line">${esc(m.route_summary)}</div>
          <div class="hero-meta-line">${esc(m.wake_sleep)}${m.weather ? ` · ${esc(m.weather)}` : ''}</div>
        </div>
        <button type="button" class="stamp-seal ${isStamped ? 'is-stamped' : ''}" id="btn-day-stamp" title="點擊幫蛋蛋蓋旅行印章">
          <span class="stamp-date">${esc(m.stamp_month_day)}</span>
          <span class="stamp-place">${esc(m.stamp_place)}</span>
          <span class="stamp-hint">${isStamped ? '✓ 已集章' : '點我集章'}</span>
        </button>
      </div>

      <div class="disclaimer-box">${renderInlineMd(m.disclaimer).replace(/\n/g, '<br/>')}</div>

      <div class="tag-row">
        ${(m.tags || [])
          .map((tag, idx) => {
            const tones = ['mist', 'pine', 'mustard', 'terracotta'];
            return `<span class="tag-chip tag-chip--${tones[idx % tones.length]}">${esc(tag)}</span>`;
          })
          .join('')}
      </div>

      ${introBubbleHtml || introBulletsHtml}
    `;

    document.getElementById('btn-day-stamp').addEventListener('click', () => {
      const added = engine.toggleStamp(state.currentDayNum, `${m.stamp_month_day} ${m.stamp_place}`);
      renderHeader();
      renderMultiDayNavigator();
      showToast(added ? `已蓋上 Day ${state.currentDayNum}「${m.stamp_place}」紀念章！` : `已取消 Day ${state.currentDayNum} 印章`);
    });
  }

  function renderCharacterStudio() {
    const engine = state.engine;
    const data = engine.data;
    const dna = data.immutable_dna;
    const curRev = engine.getCurrentRevision();
    const ageInfo = engine.getLivingAge();
    const isPreviewingOther = Boolean(engine.previewRevisionId && engine.previewRevisionId !== data.active_revision_id);
    const permanentUrl = engine.getPermanentUrl();
    const previewUrl = engine.getRevisionPreviewUrl(curRev.revision_id, state.currentDayNum);

    if (!state.diffAfterId || !engine.findRevision(state.diffAfterId)) {
      state.diffAfterId = curRev.revision_id;
    }
    if (!engine.findRevision(state.diffBeforeId)) {
      state.diffBeforeId = data.revisions[0].revision_id;
    }

    const diffResult = engine.computeRevisionDiff(state.diffBeforeId, state.diffAfterId);
    const activeMilestone =
      (data.growth_milestones || []).find((m) => m.age === state.selectedMilestoneAge) ||
      (data.growth_milestones || [])[0];

    const root = document.getElementById('character-studio-root');
    root.innerHTML = `
      <div class="section-eyebrow">${esc(t('char_studio_eyebrow'))}</div>
      <h2 class="section-title">
        <span>${esc(t('char_studio_title'))}</span>
        <span class="status-badge status-badge--moss">ID: ${esc(data.character_id)}</span>
        <span class="status-badge status-badge--mist">${esc(curRev.revision_id)}</span>
        <span class="status-badge status-badge--mustard">實時 ${esc(ageInfo.displayAgeText)}</span>
      </h2>

      <div class="studio-card">
        <!-- Immutable Permanent Link & Revision Preview Link -->
        <div class="link-bar-grid">
          <div class="link-box link-box--permanent">
            <div class="link-box-head">
              <span class="link-box-label">${esc(t('perm_link_label'))}</span>
              <span class="status-badge status-badge--moss">LOCKED · 不斷鏈</span>
            </div>
            <div class="link-value-row">
              <code class="link-code" id="permanent-link-display">${esc(permanentUrl)}</code>
              <button type="button" class="btn btn--sm btn--primary" id="btn-copy-permanent">${esc(t('copy_btn'))}</button>
            </div>
          </div>

          <div class="link-box">
            <div class="link-box-head">
              <span class="link-box-label">${esc(t('preview_link_label'))}</span>
              <span class="status-badge status-badge--mist">${isPreviewingOther ? '預覽中' : '當前生效版'}</span>
            </div>
            <div class="link-value-row">
              <code class="link-code" id="preview-link-display">${esc(previewUrl)}</code>
              <button type="button" class="btn btn--sm" id="btn-copy-preview">${esc(t('copy_btn'))}</button>
            </div>
          </div>
        </div>

        <!-- Real-Time Living Age Growth Axis (Nov 2 Birthday: Age 15 -> 20 Maturity Lock) -->
        <div class="growth-panel">
          <div class="growth-header">
            <span class="axis-title">真實時間成長引擎（11 月 2 日生日 · 15 歲 → 20 歲外貌定型）</span>
            <span class="status-badge status-badge--moss">
              ${ageInfo.isMaturityLocked ? '已達 20 歲成熟定型' : `距滿 ${ageInfo.nextAge} 歲尚餘 ${ageInfo.daysToNextBday} 日`}
            </span>
          </div>
          <div style="font-size:0.78rem;color:var(--ink-muted);">
            出生基準：<strong>${esc(dna.birth_date)}（${esc(dna.birthday_display)}）</strong> · 當前實時年齡：<strong>${esc(ageInfo.displayAgeText)}</strong> ·
            ${ageInfo.alcoholRestricted ? '<strong style="color:var(--accent-terracotta);">未滿 18 歲嚴格唔飲酒</strong>' : '已成年'}
          </div>
          <div class="growth-bar-track" aria-label="15 to 20 growth progress">
            <div class="growth-bar-fill" style="width:${Math.max(8, ageInfo.growthProgressPct)}%"></div>
          </div>
          <div class="growth-milestones-row">
            ${(data.growth_milestones || [])
              .map(
                (ms) => `
                <button type="button"
                        class="milestone-chip ${ms.age === state.selectedMilestoneAge ? 'is-active' : ''}"
                        data-milestone-age="${ms.age}">
                  <div style="font-weight:800;">${ms.age} 歲${ms.age === 20 ? '定型' : ''}</div>
                  <div style="font-size:0.66rem;opacity:0.84;">${ms.height_cm}cm</div>
                </button>`
              )
              .join('')}
          </div>
          ${
            activeMilestone
              ? `<div class="milestone-detail-box">
                   <strong>${activeMilestone.age} 歲｜${esc(activeMilestone.school_stage)}（${esc(activeMilestone.year_label)} · 約 ${activeMilestone.height_cm}cm）</strong><br/>
                   ${esc(activeMilestone.face_body_evolution)}
                 </div>`
              : ''
          }
        </div>

        <!-- Version Evolution Axis -->
        <div class="evolution-axis-wrap">
          <div class="axis-header">
            <span class="axis-title">版本演進軸（Stage 1 → Stage 2 → Stage 3 → Stage 4+ 漸進美化）</span>
            <span style="font-size:0.75rem;color:var(--ink-muted);">主版本：<strong>${esc(data.active_revision_id)}</strong>${isPreviewingOther ? `（正預覽 ${esc(curRev.revision_id)}）` : ''}</span>
          </div>

          <div class="axis-track" id="version-axis-track">
            ${data.revisions
              .map((rev, idx) => {
                const isSelected = rev.revision_id === curRev.revision_id;
                const isActive = rev.revision_id === data.active_revision_id;
                return `
                  ${idx > 0 ? '<span class="axis-arrow" aria-hidden="true">→</span>' : ''}
                  <button type="button"
                          class="rev-node ${isSelected ? 'is-selected' : ''}"
                          data-rev-id="${esc(rev.revision_id)}"
                          aria-pressed="${isSelected}">
                    <span class="rev-node-top">
                      <span>${esc(rev.revision_id)}</span>
                      ${isActive ? '<span style="font-size:0.65rem;opacity:0.9;">●</span>' : ''}
                    </span>
                    <span class="rev-node-sub">Stage ${esc(rev.stage)} · ${esc(rev.release_date)}</span>
                  </button>
                `;
              })
              .join('')}
            <span class="axis-arrow" aria-hidden="true">→</span>
            <button type="button" class="btn btn--primary" id="btn-open-add-rev">${esc(t('add_rev_btn'))}</button>
          </div>

          <div class="action-toolbar">
            <button type="button" class="btn btn--warn btn--sm" id="btn-rollback-v1">${esc(t('rollback_v1_btn'))}</button>
            ${
              isPreviewingOther
                ? `<button type="button" class="btn btn--primary btn--sm" id="btn-promote-preview">設 ${esc(curRev.revision_id)} 為預設生效版</button>`
                : ''
            }
            <button type="button" class="btn btn--sm" id="btn-test-fallback">${esc(t('test_fallback_btn'))}</button>
            <button type="button" class="btn btn--sm" id="btn-export-json">${esc(t('export_json_btn'))}</button>
            <button type="button" class="btn btn--sm" id="btn-import-json">${esc(t('import_json_btn'))}</button>
            <button type="button" class="btn btn--sm btn--primary" id="btn-open-cloud-kit">Grok / 跨平台接管套件</button>
            <button type="button" class="btn btn--danger btn--sm" id="btn-reset-local">${esc(t('reset_local_btn'))}</button>
          </div>
        </div>

        <!-- Main Showcase: Version Lookbook + Locked Canon DNA (Zero Frontend Canon Reference Sheets) -->
        <div class="showcase-grid">
          <div class="portrait-card">
            <div class="portrait-frame" id="portrait-frame-clickable" style="cursor:zoom-in;">
              <span class="portrait-stage-badge" id="portrait-stage-badge">
                ${esc(curRev.revision_id)} · ${esc(curRev.stage_label)}
              </span>
              <img id="active-character-portrait" alt="DanDan Character Portrait" />
            </div>

            <div class="fallback-banner" id="portrait-fallback-banner" role="alert"></div>

            <p class="portrait-caption" id="portrait-caption">
              ${esc(curRev.portrait_caption)}
            </p>

            <div class="backend-note-box">
              後台鎖臉紅線（v3.2）：官方基準原圖僅存於 Repo <code>assets/canon/</code> 與 Drive <code>00_Canon_Images/</code> 供 AI 生圖鎖臉鎖髮用，前台手帳頁永不展示。
            </div>
          </div>

          <div class="dna-card">
            <div class="dna-header">
              <span class="dna-title">${esc(t('dna_section_title'))}</span>
              <span class="status-badge status-badge--moss">0 走樣紅線</span>
            </div>

            <ul class="dna-list">
              <li class="dna-item">
                <span class="dna-key">角色身份</span>
                <span class="dna-val"><strong>${esc(dna.name_en)}（${esc(dna.name_zh)}／${esc(dna.name_jp)}）</strong> · ID <code>${esc(dna.id)}</code></span>
              </li>
              <li class="dna-item">
                <span class="dna-key">生日成長</span>
                <span class="dna-val">${esc(dna.birthday_display)} · 實時 <strong>${esc(ageInfo.displayAgeText)}</strong>（15→20 歲定型）· <strong>唔飲酒</strong></span>
              </li>
              <li class="dna-item">
                <span class="dna-key">鎖定髮色</span>
                <span class="dna-val"><span class="swatch-dot" style="background:${esc(dna.hair.color_hex)}"></span><code>${esc(dna.hair.color_hex)}</code> ${esc(dna.hair.style)}</span>
              </li>
              <li class="dna-item">
                <span class="dna-key">鎖定眼神</span>
                <span class="dna-val"><span class="swatch-dot" style="background:${esc(dna.eyes.color_hex)}"></span>${esc(dna.eyes.style)}・${esc(dna.eyes.tone)}</span>
              </li>
              <li class="dna-item">
                <span class="dna-key">美人痣</span>
                <span class="dna-val">${esc(dna.face_detail.beauty_mark)}</span>
              </li>
            </ul>

            <div class="canon-strip-label" style="margin-top:8px;">官方 5 色 Canon 色票（點擊複製 HEX）</div>
            <div class="palette-row">
              ${data.color_palette
                .map(
                  (c) => `
                  <button type="button" class="palette-swatch-btn" data-copy-hex="${esc(c.hex)}" title="${esc(c.name)} ${esc(c.zh)}">
                    <div class="palette-chip-color" style="background:${esc(c.hex)}"></div>
                    <span class="palette-chip-hex">${esc(c.hex)}</span>
                  </button>`
                )
                .join('')}
            </div>

            <div class="chibi-sync-box">
              <div class="chibi-stage-svg" id="studio-chibi-svg">
                ${window.DanDanChibi.renderFullChibi(dna, curRev, engine.selectedExpressionId, { indoorMode: state.indoorMode })}
              </div>
              <div class="chibi-sync-info">
                <h4>Q 版同步驗證（${esc(curRev.revision_id)}）</h4>
                <p>髮色實時綁定 <code>${esc(dna.hair.color_hex)}</code>，並保留左臉頰美人痣與當前版本穿搭。</p>
                <p style="margin-top:4px;color:var(--accent-pine);font-weight:600;">${esc(curRev.title)}</p>
              </div>
            </div>

            <div class="canon-strip-label" style="margin-top:8px;">${esc(t('expr_section_title'))}</div>
            <div class="expr-pills" id="expr-pills">
              ${dna.expressions_canon
                .map(
                  (ex) => `
                  <button type="button"
                          class="expr-btn ${engine.selectedExpressionId === ex.id ? 'is-active' : ''}"
                          data-expr-id="${esc(ex.id)}">
                    ${ex.index}. ${esc(ex.en)} (${esc(ex.zh)})
                  </button>`
                )
                .join('')}
            </div>
          </div>
        </div>

        <!-- Before / After Field-by-Field Diff Panel -->
        <div class="diff-panel">
          <div class="diff-controls">
            <span class="axis-title">${esc(t('diff_section_title'))}</span>
            <label style="font-size:0.76rem;color:var(--ink-muted);">Before
              <select class="diff-select" id="diff-before-select">
                ${data.revisions
                  .map(
                    (r) =>
                      `<option value="${esc(r.revision_id)}" ${r.revision_id === state.diffBeforeId ? 'selected' : ''}>${esc(r.revision_id)} (Stage ${r.stage})</option>`
                  )
                  .join('')}
              </select>
            </label>
            <span aria-hidden="true">→</span>
            <label style="font-size:0.76rem;color:var(--ink-muted);">After
              <select class="diff-select" id="diff-after-select">
                ${data.revisions
                  .map(
                    (r) =>
                      `<option value="${esc(r.revision_id)}" ${r.revision_id === state.diffAfterId ? 'selected' : ''}>${esc(r.revision_id)} (Stage ${r.stage})</option>`
                  )
                  .join('')}
              </select>
            </label>
          </div>

          <div class="diff-list">
            <div class="diff-row">
              <div class="diff-row-head">
                <span class="diff-field-label">LOCKED CANON DNA（主連結・銀灰髮 #C2C2C6・左臉頰美人痣・11/2 生日）</span>
                <span class="status-badge status-badge--moss">LOCKED · 零走樣</span>
              </div>
              <div class="diff-cols">
                <div class="diff-cell"><span class="diff-cell-tag">${esc(diffResult.baseRev.revision_id)}</span><code>?id=${esc(data.character_id)}</code> · 銀灰鮑伯頭 (${esc(dna.hair.color_hex)})</div>
                <div class="diff-cell"><span class="diff-cell-tag">${esc(diffResult.targetRev.revision_id)}</span><code>?id=${esc(data.character_id)}</code> · 銀灰鮑伯頭 (${esc(dna.hair.color_hex)})</div>
              </div>
            </div>
            ${diffResult.rows
              .map(
                (row) => `
                <div class="diff-row ${row.changed ? 'is-changed' : ''}">
                  <div class="diff-row-head">
                    <span class="diff-field-label">${esc(row.label)}</span>
                    <span class="status-badge ${row.changed ? 'status-badge--mustard' : 'status-badge--mist'}">${row.changed ? '已演進升級' : '維持一致'}</span>
                  </div>
                  <div class="diff-cols">
                    <div class="diff-cell"><span class="diff-cell-tag">${esc(diffResult.baseRev.revision_id)}</span>${esc(row.before)}</div>
                    <div class="diff-cell"><span class="diff-cell-tag">${esc(diffResult.targetRev.revision_id)}</span>${esc(row.after)}</div>
                  </div>
                </div>`
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    // Bind Portrait Image with Canon Fallback + Lightbox
    const portraitImg = document.getElementById('active-character-portrait');
    const fallbackBanner = document.getElementById('portrait-fallback-banner');
    const targetSrc = curRev.portrait_url;
    const targetAlt = `${dna.name_en} ${curRev.revision_id} ${curRev.title}`;
    engine.applyImageWithCanonFallback(portraitImg, fallbackBanner, targetSrc, targetAlt);
    document.getElementById('portrait-frame-clickable').addEventListener('click', () => {
      openLightbox(portraitImg.src, targetAlt);
    });

    // Wire Copy Buttons
    document.getElementById('btn-copy-permanent').addEventListener('click', () => {
      copyText(permanentUrl, '已複製永久主連結（?id=dandan_01）');
    });
    document.getElementById('btn-copy-preview').addEventListener('click', () => {
      copyText(previewUrl, `已複製 ${curRev.revision_id} 預覽連結`);
    });

    // Wire Growth Milestones
    root.querySelectorAll('[data-milestone-age]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedMilestoneAge = Number(btn.dataset.milestoneAge);
        renderCharacterStudio();
      });
    });

    // Wire Revision Axis Nodes
    root.querySelectorAll('.rev-node').forEach((btn) => {
      btn.addEventListener('click', () => {
        const revId = btn.dataset.revId;
        state.diffAfterId = revId;
        engine.selectRevision(revId, false);
        renderAll();
        showToast(`已切換預覽 ${revId}（主連結 ?id=dandan_01 不變）`);
      });
    });

    // Wire Action Toolbar
    document.getElementById('btn-open-add-rev').addEventListener('click', openAddRevisionModal);
    document.getElementById('btn-rollback-v1').addEventListener('click', () => {
      engine.rollbackToRevision('v1.0');
      state.diffAfterId = 'v1.0';
      renderAll();
      showToast('已一鍵回滾至 v1.0 基準規格，主連結 ?id=dandan_01 維持不變');
    });

    const promoteBtn = document.getElementById('btn-promote-preview');
    if (promoteBtn) {
      promoteBtn.addEventListener('click', () => {
        engine.selectRevision(curRev.revision_id, true);
        renderAll();
        showToast(`已將 ${curRev.revision_id} 設為預設生效版並保存至 localStorage`);
      });
    }

    document.getElementById('btn-test-fallback').addEventListener('click', () => {
      const brokenUrl = 'https://invalid-asset-test.example/dandan-missing-404.jpg';
      engine.applyImageWithCanonFallback(portraitImg, fallbackBanner, brokenUrl, 'Broken URL Canon Fallback Test');
      showToast('已觸發失效網址測試，正自動降級至內建 Canon 防破圖插畫');
    });

    document.getElementById('btn-export-json').addEventListener('click', () => {
      const jsonStr = engine.exportJsonString();
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${data.character_id}_character_data.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`已匯出 ${data.character_id}_character_data.json`);
    });

    document.getElementById('btn-import-json').addEventListener('click', openJsonModal);
    document.getElementById('btn-open-cloud-kit').addEventListener('click', openCloudKitModal);

    document.getElementById('btn-reset-local').addEventListener('click', () => {
      engine.resetToFactory();
      state.diffBeforeId = 'v1.0';
      state.diffAfterId = engine.getCurrentRevision().revision_id;
      renderAll();
      showToast('已重置本機 localStorage，恢復官方出廠 CHARACTER_DATA');
    });

    root.querySelectorAll('.palette-swatch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        copyText(btn.dataset.copyHex, `已複製官方色碼 ${btn.dataset.copyHex}`);
      });
    });

    root.querySelectorAll('.expr-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        engine.selectedExpressionId = btn.dataset.exprId;
        renderAll();
      });
    });

    document.getElementById('diff-before-select').addEventListener('change', (e) => {
      state.diffBeforeId = e.target.value;
      renderCharacterStudio();
    });
    document.getElementById('diff-after-select').addEventListener('change', (e) => {
      state.diffAfterId = e.target.value;
      renderCharacterStudio();
    });
  }

  function renderCloseupFeatureSection() {
    const root = document.getElementById('closeup-root');
    const study = state.diary.closeup_study;
    const features = state.engine.data.micro_features_profile || [];
    if (!root) return;
    if (!study || state.diary.awaiting_grok_drop) {
      root.innerHTML = '';
      root.style.display = 'none';
      return;
    }
    root.style.display = '';

    const focusSet = new Set(study.focus_features || []);

    root.innerHTML = `
      <div class="pill-heading pill-heading--pine">${esc(t('closeup_title'))}</div>
      <div class="closeup-card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <span class="status-badge status-badge--moss">${esc(study.badge)}</span>
          <button type="button" class="btn btn--sm" id="btn-copy-tweak-notes">複製微調意見給下一版</button>
        </div>
        <h3 style="margin:0 0 10px;font-size:1.02rem;color:var(--ink-charcoal);">${esc(study.title)}</h3>

        <div class="closeup-grid">
          <div>
            <div class="closeup-photo-wrap" id="closeup-photo-btn">
              <img src="${esc(study.src)}" alt="${esc(study.title)}" />
            </div>
            <p class="portrait-caption">${esc(study.caption)}</p>
          </div>
          <div style="min-width:0;">
            <p style="margin:0 0 10px;font-size:0.82rem;color:var(--ink-muted);">${esc(study.photographer_note)}</p>
            <div class="micro-grid">
              ${features
                .map((feat) => {
                  const isFocused = focusSet.has(feat.id);
                  const savedFb = state.engine.featureFeedback[feat.id];
                  return `
                    <div class="micro-item ${isFocused ? 'is-focused' : ''}">
                      <div class="micro-item-head">
                        <strong style="color:var(--ink-charcoal);">${esc(feat.label)}</strong>
                        <span class="status-badge ${feat.locked_core ? 'status-badge--moss' : 'status-badge--mist'}">${feat.locked_core ? '核心鎖定' : '漸進細化'}</span>
                      </div>
                      <div style="color:var(--ink-muted);font-size:0.75rem;line-height:1.45;margin-bottom:6px;">${esc(feat.current_spec)}</div>
                      ${
                        savedFb
                          ? `<div style="font-size:0.72rem;color:var(--accent-terracotta);margin-bottom:5px;">你的微調備註：${esc(savedFb.note)}</div>`
                          : ''
                      }
                      <button type="button" class="btn btn--sm" data-tweak-feature="${esc(feat.id)}" data-tweak-label="${esc(feat.label)}">
                        ${savedFb ? '修改微調意見' : '標記微調意見'}
                      </button>
                    </div>`;
                })
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('closeup-photo-btn').addEventListener('click', () => {
      openLightbox(study.src, study.caption);
    });

    root.querySelectorAll('[data-tweak-feature]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fid = btn.dataset.tweakFeature;
        const flabel = btn.dataset.tweakLabel;
        const existing = state.engine.featureFeedback[fid]?.note || '';
        const input = window.prompt(`請輸入對「${flabel}」嘅微調意見（留空即清除）：`, existing);
        if (input === null) return;
        state.engine.setFeatureFeedback(fid, input);
        renderCloseupFeatureSection();
        showToast(input.trim() ? `已記錄「${flabel}」微調意見至 localStorage` : `已清除「${flabel}」微調備註`);
      });
    });

    document.getElementById('btn-copy-tweak-notes').addEventListener('click', () => {
      const fb = state.engine.featureFeedback || {};
      const keys = Object.keys(fb);
      if (!keys.length) {
        copyText(`DanDan (dandan_01) Day ${state.currentDayNum} 特寫外觀 OK，保持現有美人痣／眉眼／肌理方向！`, '未有標記微調，已複製「維持現有方向」確認句');
        return;
      }
      const lines = keys.map((k) => `- ${k}: ${fb[k].note}`);
      copyText(`DanDan (dandan_01) Day ${state.currentDayNum} 面部微特徵微調意見：\n${lines.join('\n')}`, '已複製全部微調意見，可直接貼俾 Agent 下一版跟進！');
    });
  }

  function renderOutfitSection() {
    const outfitRoot = document.getElementById('outfit-root');
    if (!outfitRoot) return;
    if (state.diary.awaiting_grok_drop || !state.diary.outfit_editorial) {
      outfitRoot.innerHTML = '';
      outfitRoot.style.display = 'none';
      return;
    }
    outfitRoot.style.display = '';
    const engine = state.engine;
    const dna = engine.data.immutable_dna;
    const curRev = engine.getCurrentRevision();
    const editorial = state.diary.outfit_editorial;
    const outfitItems = [
      curRev.outfit.outerwear,
      curRev.outfit.top,
      curRev.outfit.bottom,
      curRev.outfit.footwear,
      curRev.outfit.accessories
    ].filter(Boolean);

    outfitRoot.innerHTML = `
      <div class="pill-heading pill-heading--pine">${esc(t('outfit_card_title'))} · ${esc(curRev.revision_id)}</div>
      <div class="outfit-card">
        <div class="outfit-mode-toggle" role="group" aria-label="室內外穿搭模式切換">
          <button type="button" class="mode-pill-btn ${!state.indoorMode ? 'is-active' : ''}" data-outfit-mode="outdoor">戶外雪地（著外套＋帽）</button>
          <button type="button" class="mode-pill-btn ${state.indoorMode ? 'is-active' : ''}" data-outfit-mode="indoor">室內暖氣（除外套・高領）</button>
        </div>

        <div class="outfit-grid">
          <div class="outfit-visuals-col">
            <div class="outfit-chibi-col" style="width:100%;">
              <div style="width:96px;">
                ${window.DanDanChibi.renderFullChibi(dna, curRev, engine.selectedExpressionId, { indoorMode: state.indoorMode })}
              </div>
              <span style="font-size:0.7rem;color:var(--accent-pine);font-weight:700;margin-top:4px;">
                ${state.indoorMode ? '室內除大衣模式' : '戶外保暖模式'} · ${esc(dna.hair.color_hex)}
              </span>
            </div>
            ${
              curRev.portrait_url
                ? `<div class="outfit-lookbook-thumb" id="outfit-lookbook-zoom" title="點擊放大今日穿搭全身圖">
                     <img src="${esc(curRev.portrait_url)}" alt="${esc(curRev.title)}" />
                   </div>`
                : ''
            }
          </div>

          <div style="min-width:0;">
            <h3 style="margin:0 0 8px;font-size:1rem;color:var(--ink-charcoal);">${esc(editorial.title || curRev.title)}</h3>
            <ul class="outfit-list">
              ${outfitItems.map((item) => `<li>${esc(item)}</li>`).join('')}
            </ul>
            <div style="padding:8px 10px;border-radius:8px;background:var(--bg-washi);border:1px solid var(--line-hair);font-size:0.8rem;margin:8px 0;">
              <strong>${state.indoorMode ? '室內貼士' : '戶外貼士'}：</strong>${esc(state.indoorMode ? editorial.indoor_tip : editorial.outdoor_tip)}
            </div>
            <div class="stage-swatch-row">
              ${(curRev.stage_palette || [])
                .map(
                  (sw) => `
                  <span class="stage-swatch-pill">
                    <span class="swatch-dot" style="background:${esc(sw.hex)}"></span>
                    ${esc(sw.label)} <code>${esc(sw.hex)}</code>
                  </span>`
                )
                .join('')}
            </div>
            <p style="margin:8px 0 6px;font-size:0.84rem;">${esc(editorial.mag_note)}</p>
            <p style="margin:0 0 10px;font-size:0.75rem;color:var(--ink-muted);"><strong>雜誌參考：</strong>${esc(editorial.mag_source)}</p>
            <div class="tag-row" style="margin-bottom:0;">
              <span class="tag-chip tag-chip--mist">${esc(editorial.pills[0])}</span>
              <span class="tag-chip tag-chip--pine">睡衣：${esc(curRev.outfit.sleepwear)}</span>
            </div>
          </div>
        </div>
      </div>
    `;

    document.querySelectorAll('[data-outfit-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.indoorMode = btn.dataset.outfitMode === 'indoor';
        renderOutfitSection();
        renderCharacterStudio();
      });
    });

    const zoomBox = document.getElementById('outfit-lookbook-zoom');
    if (zoomBox && curRev.portrait_url) {
      zoomBox.addEventListener('click', () => openLightbox(curRev.portrait_url, curRev.portrait_caption));
    }
  }

  function renderTimelineSection() {
    const timelineRoot = document.getElementById('timeline-root');
    if (!timelineRoot) return;
    if (state.diary.awaiting_grok_drop || !state.diary.timeline) {
      timelineRoot.innerHTML = '';
      timelineRoot.style.display = 'none';
      return;
    }
    timelineRoot.style.display = '';
    const items = state.diary.timeline;
    timelineRoot.innerHTML = `
      <div class="pill-heading pill-heading--mustard">${esc(t('timeline_title'))}</div>
      <div class="timeline-list" id="timeline-list">
        ${items
          .map(
            (row) => `
            <div class="timeline-row">
              <div class="timeline-meta">
                <span class="timeline-time">${esc(row.time)}</span>
                <span class="timeline-icon timeline-icon--${esc(row.tone)}" aria-hidden="true">
                  ${timelineIconSvg(row.icon)}
                </span>
              </div>
              <div class="timeline-text">${esc(row.text)}</div>
            </div>`
          )
          .join('')}
      </div>
    `;
  }

  function renderRouteMapSection() {
    const mapRoot = document.getElementById('map-root');
    if (!mapRoot) return;
    if (state.diary.awaiting_grok_drop || !state.diary.route_map) {
      mapRoot.innerHTML = '';
      mapRoot.style.display = 'none';
      return;
    }
    mapRoot.style.display = '';
    const rm = state.diary.route_map;
    const stops = rm.stops || [];
    const s1 = stops[0];
    const sg = stops[1];
    const s2 = stops[2];
    const s3 = stops[3];
    const s4 = stops[4];
    const isDay6 = state.currentDayNum === 6;

    // Strictly non-overlapping layout coordinates verified via bounding-box QA for every day
    const svgInner = isDay6
      ? `
        <path d="M 118 102 L 234 156 L 352 198 L 436 122 L 516 198" fill="none" stroke="#F3DF8B" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity="0.6"/>
        <path d="M 118 102 L 234 156 L 352 198 L 436 122 L 516 198" fill="none" stroke="#C45B4D" stroke-width="2.4" stroke-dasharray="6 6" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="148" y="244" width="278" height="24" rx="12" fill="#F4EFE6" stroke="#E6DFD3" stroke-width="1.2"/>
        <text id="map-label-road" x="287" y="260" font-size="11" font-weight="700" fill="#5D554B" text-anchor="middle">${esc(rm.road_label)}</text>

        <g id="map-stop-1">
          <text id="map-label-1" x="118" y="64" font-size="12.5" font-weight="800" fill="#2C302E" text-anchor="middle">${esc(s1.name)}</text>
          <text x="118" y="79" font-size="10.2" fill="#6E736F" text-anchor="middle">${esc(s1.sub)}</text>
          <circle cx="118" cy="102" r="14" fill="#A9CBB7" stroke="#2C302E" stroke-width="2"/>
          <text x="118" y="107" font-size="13" font-weight="800" fill="#2C302E" text-anchor="middle">1</text>
        </g>

        <g id="map-stop-gate">
          <rect x="225" y="142" width="18" height="24" rx="3" fill="#D8B68A" stroke="#2C302E" stroke-width="1.7"/>
          <text id="map-label-gate" x="234" y="128" font-size="12" font-weight="700" fill="#2C302E" text-anchor="middle">${esc(sg.name)}</text>
        </g>

        <g id="map-stop-2">
          <circle cx="352" cy="198" r="14" fill="#F3DF8B" stroke="#2C302E" stroke-width="2"/>
          <text x="352" y="203" font-size="13" font-weight="800" fill="#2C302E" text-anchor="middle">2</text>
          <text id="map-label-2" x="352" y="232" font-size="12" font-weight="800" fill="#2C302E" text-anchor="middle">${esc(s2.name)}</text>
        </g>

        <g id="map-stop-3">
          <text id="map-label-3" x="436" y="84" font-size="12.5" font-weight="800" fill="#3A5F4B" text-anchor="middle">${esc(s3.name)}</text>
          <text x="436" y="99" font-size="10.2" fill="#6E736F" text-anchor="middle">${esc(s3.sub)}</text>
          <circle cx="436" cy="122" r="14" fill="#EBB4B0" stroke="#2C302E" stroke-width="2"/>
          <text x="436" y="127" font-size="13" font-weight="800" fill="#2C302E" text-anchor="middle">3</text>
        </g>

        <g id="map-stop-4">
          <path d="M 502 164 L 516 151 L 530 164 Z" fill="#C45B4D" stroke="#2C302E" stroke-width="1.5"/>
          <rect x="506" y="164" width="20" height="11" fill="#FCF9F2" stroke="#2C302E" stroke-width="1.4"/>
          <circle cx="516" cy="198" r="14" fill="#EBB4B0" stroke="#2C302E" stroke-width="2"/>
          <text x="516" y="203" font-size="13" font-weight="800" fill="#2C302E" text-anchor="middle">4</text>
          <text id="map-label-4" x="516" y="232" font-size="12.5" font-weight="800" fill="#2C302E" text-anchor="middle">${esc(s4.name)}</text>
        </g>
      `
      : `
        <path d="M 118 206 L 234 162 L 352 94" fill="none" stroke="#F3DF8B" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity="0.65"/>
        <path d="M 118 206 L 234 162 L 352 94 L 434 156 L 516 206"
              fill="none" stroke="#C45B4D" stroke-width="2.4" stroke-dasharray="6 6" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="164" y="218" width="218" height="26" rx="13" fill="#F4EFE6" stroke="#E6DFD3" stroke-width="1.2"/>
        <text id="map-label-road" x="273" y="235" font-size="11.5" font-weight="700" fill="#5D554B" text-anchor="middle">${esc(rm.road_label)}</text>

        <g id="map-stop-1">
          <path d="M 106 176 L 118 167 L 130 176 Z" fill="#C45B4D" stroke="#2C302E" stroke-width="1.4"/>
          <rect x="109" y="176" width="18" height="10" fill="#D8CEC2" stroke="#2C302E" stroke-width="1.4"/>
          <circle cx="118" cy="206" r="14" fill="#F3DF8B" stroke="#2C302E" stroke-width="2"/>
          <text x="118" y="211" font-size="13" font-weight="800" fill="#2C302E" text-anchor="middle">1</text>
          <text id="map-label-1" x="118" y="242" font-size="12.5" font-weight="700" fill="#2C302E" text-anchor="middle">${esc(s1.name)}</text>
          <text x="118" y="258" font-size="10.5" fill="#6E736F" text-anchor="middle">${esc(s1.sub)}</text>
        </g>

        <g id="map-stop-gate">
          <rect x="225" y="142" width="18" height="26" rx="2" fill="#D8B68A" stroke="#2C302E" stroke-width="1.7"/>
          <path d="M 221 144 Q 234 134 247 144" fill="none" stroke="#2C302E" stroke-width="2" stroke-linecap="round"/>
          <text id="map-label-gate" x="234" y="126" font-size="12.5" font-weight="700" fill="#2C302E" text-anchor="middle">${esc(sg.name)}</text>
        </g>

        <g id="map-stop-2">
          <path d="M 336 60 Q 352 48 368 60 Z" fill="#C88D32" stroke="#2C302E" stroke-width="1.5"/>
          <path d="M 343 60 V 68 M 352 60 V 68 M 361 60 V 68" stroke="#2C302E" stroke-width="1.6"/>
          <text id="map-label-2" x="352" y="34" font-size="13" font-weight="800" fill="#2C302E" text-anchor="middle">${esc(s2.name)}</text>
          <circle cx="352" cy="94" r="14" fill="#EBB4B0" stroke="#2C302E" stroke-width="2"/>
          <text x="352" y="99" font-size="13" font-weight="800" fill="#2C302E" text-anchor="middle">2</text>
        </g>

        <g id="map-stop-3">
          <text id="map-label-3" x="434" y="130" font-size="12" font-weight="700" fill="#3A5F4B" text-anchor="middle">${esc(s3.name)}</text>
          <circle cx="434" cy="156" r="14" fill="#A9CBB7" stroke="#2C302E" stroke-width="2"/>
          <text x="434" y="161" font-size="13" font-weight="800" fill="#2C302E" text-anchor="middle">3</text>
        </g>

        <g id="map-stop-4">
          <path d="M 500 172 L 516 158 L 532 172 Z" fill="#C45B4D" stroke="#2C302E" stroke-width="1.6"/>
          <rect x="504" y="172" width="24" height="12" fill="#FCF9F2" stroke="#2C302E" stroke-width="1.5"/>
          <circle cx="516" cy="206" r="14" fill="#EBB4B0" stroke="#2C302E" stroke-width="2"/>
          <text x="516" y="211" font-size="13" font-weight="800" fill="#2C302E" text-anchor="middle">4</text>
          <text id="map-label-4" x="516" y="242" font-size="12.5" font-weight="800" fill="#2C302E" text-anchor="middle">${esc(s4.name)}</text>
          <text x="516" y="258" font-size="10.5" fill="#6E736F" text-anchor="middle">${esc(s4.sub)}</text>
        </g>
      `;

    document.getElementById('map-root').innerHTML = `
      <div class="pill-heading pill-heading--mist">${esc(t('map_title'))} · Day ${state.currentDayNum}</div>
      <div class="route-map-card">
        <div class="route-svg-wrap">
          <svg id="route-map-svg" viewBox="0 0 580 286" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Day ${state.currentDayNum} 路線圖">
            <rect width="580" height="286" rx="10" fill="#FCF9F2"/>
            <path d="M 46 18 C 60 88, 34 176, 52 268" fill="none" stroke="#B7D0E1" stroke-width="24" stroke-linecap="round"/>
            <path d="M 46 18 C 60 88, 34 176, 52 268" fill="none" stroke="#5B7A94" stroke-width="2" stroke-dasharray="6 5" opacity="0.65"/>
            <text id="map-label-river" x="20" y="142" font-size="11.5" font-weight="600" fill="#39556C"
                  transform="rotate(-90 20 142)" text-anchor="middle">${esc(rm.river_label)}</text>
            ${svgInner}
          </svg>
        </div>
        <p class="route-summary">${esc(rm.summary)}</p>
      </div>
    `;
  }

  function renderPhotoCard(photo) {
    if (!photo) return '';
    const tagClass = photo.is_composite ? 'photo-tag--composite' : 'photo-tag--real';
    return `
      <div class="photo-polaroid">
        <span class="photo-tag ${tagClass}">${esc(photo.tag)}</span>
        <img src="${esc(photo.src)}" alt="${esc(photo.caption)}" data-lightbox-src="${esc(photo.src)}" data-lightbox-cap="${esc(photo.caption)}" />
        <p class="photo-caption">${esc(photo.caption)}</p>
        <p class="photo-credit">${
          photo.source_url && photo.source_url.startsWith('http')
            ? `<a href="${esc(photo.source_url)}" target="_blank" rel="noopener noreferrer">${esc(photo.credit)}</a>`
            : esc(photo.credit)
        }</p>
      </div>
    `;
  }

  function renderMarkdownBlock(mdText) {
    const lines = String(mdText || '').split(/\r?\n/);
    const out = [];
    let i = 0;

    function isTableLine(line) {
      return /^\s*\|.+\|\s*$/.test(line);
    }

    function isTableSep(line) {
      return /^\s*\|?[\s:\-|]+\|?\s*$/.test(line) && line.includes('-');
    }

    while (i < lines.length) {
      const raw = lines[i];
      const trimmed = raw.trim();

      if (!trimmed) {
        i += 1;
        continue;
      }

      // ### Subheading (Timeline slot or subsection)
      if (/^###\s+/.test(trimmed)) {
        out.push(`<h3 class="md-h3-slot">${renderInlineMd(trimmed.replace(/^###\s+/, ''))}</h3>`);
        i += 1;
        continue;
      }

      // Blockquote
      if (trimmed.startsWith('>')) {
        const qLines = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          qLines.push(renderInlineMd(lines[i].trim().replace(/^>\s?/, '')));
          i += 1;
        }
        out.push(`<blockquote>${qLines.join('<br/>')}</blockquote>`);
        continue;
      }

      // Pipe table
      if (isTableLine(trimmed) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        const headers = trimmed
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((c) => c.trim());
        i += 2;
        const rows = [];
        while (i < lines.length && isTableLine(lines[i])) {
          const cells = lines[i]
            .trim()
            .replace(/^\||\|$/g, '')
            .split('|')
            .map((c) => c.trim());
          rows.push(cells);
          i += 1;
        }
        out.push(`
          <div class="md-table-scroll">
            <table class="md-table">
              <thead><tr>${headers.map((h) => `<th>${renderInlineMd(h)}</th>`).join('')}</tr></thead>
              <tbody>
                ${rows
                  .map(
                    (r) =>
                      `<tr>${headers.map((_, ci) => `<td>${renderInlineMd(r[ci] || '')}</td>`).join('')}</tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        `);
        continue;
      }

      // Unordered list (with optional 2-space nested bullet/numbered children)
      if (/^[-*]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length) {
          const cur = lines[i];
          if (/^[-*]\s+/.test(cur.trim()) && !/^\s{2,}/.test(cur)) {
            const text = cur.trim().replace(/^[-*]\s+/, '');
            const subItems = [];
            let subOrdered = false;
            i += 1;
            while (i < lines.length && /^\s{2,}(?:[-*]|\d+\.)\s+/.test(lines[i])) {
              const sLine = lines[i].trim();
              if (/^\d+\.\s+/.test(sLine)) {
                subOrdered = true;
                subItems.push(sLine.replace(/^\d+\.\s+/, ''));
              } else {
                subItems.push(sLine.replace(/^[-*]\s+/, ''));
              }
              i += 1;
            }
            const subHtml = subItems.length
              ? `<${subOrdered ? 'ol' : 'ul'}>${subItems.map((si) => `<li>${renderInlineMd(si)}</li>`).join('')}</${subOrdered ? 'ol' : 'ul'}>`
              : '';
            items.push(`<li>${renderInlineMd(text)}${subHtml}</li>`);
          } else {
            break;
          }
        }
        out.push(`<ul>${items.join('')}</ul>`);
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(`<li>${renderInlineMd(lines[i].trim().replace(/^\d+\.\s+/, ''))}</li>`);
          i += 1;
        }
        out.push(`<ol>${items.join('')}</ol>`);
        continue;
      }

      // Paragraph
      const pLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^###\s+/.test(lines[i].trim()) &&
        !lines[i].trim().startsWith('>') &&
        !/^[-*]\s+/.test(lines[i].trim()) &&
        !/^\d+\.\s+/.test(lines[i].trim()) &&
        !isTableLine(lines[i].trim())
      ) {
        pLines.push(renderInlineMd(lines[i].trim()));
        i += 1;
      }
      if (pLines.length) {
        out.push(`<p>${pLines.join('<br/>')}</p>`);
      }
    }
    return out.join('\n');
  }

  function renderVerbatimGrokDay(d, diaryRoot) {
    const shaShort = d.sha256 ? d.sha256.slice(0, 12) : 'locked';
    const swatchesHtml =
      d.outfit_swatches && d.outfit_swatches.length
        ? `<div class="verbatim-swatch-bar">
             ${d.outfit_swatches
               .map(
                 (sw) => `
                 <button type="button" class="stage-swatch-pill" data-copy-hex="${esc(sw.hex)}" style="cursor:pointer;" title="點擊複製色碼 ${esc(sw.hex)}">
                   <span class="swatch-dot" style="background:${esc(sw.hex)}"></span>
                   ${esc(sw.label)} <code>${esc(sw.hex)}</code>
                 </button>`
               )
               .join('')}
           </div>`
        : '';

    let photosHtml = '';
    if (d.photos && d.photos.length) {
      const photoNote =
        d.photo_sync_status === 'localized_grok_photos'
          ? `Grok Bot 蛋蛋上傳實景／合成原圖（已本地化至 assets/grok-days/day${String(d.day).padStart(2, '0')}/）`
          : d.photo_sync_status === 'grok_page_extracted_photos'
          ? `收錄自 Grok Bot 蛋蛋《新疆篇第 2 本》正式頁面並本地化至 assets/grok-days/day${String(d.day).padStart(2, '0')}/（待 Drive 相片/2027-02/ 補傳原尺寸檔後自動無損升級）`
          : `Day ${d.day} 本地化配套圖（對應 Grok 原稿相片清單；待補傳原圖後自動替換）`;
      photosHtml = `
        <section class="grok-photo-section">
          <div class="pill-heading pill-heading--pine">📷 今日實景與合成相片（${d.photos.length} 張 · 點擊放大）</div>
          <p style="margin:0 0 10px;font-size:0.76rem;color:var(--ink-muted);">${esc(photoNote)}</p>
          <div class="grok-photo-grid">
            ${d.photos
              .map(
                (photo) => `
                <div class="photo-polaroid">
                  <span class="photo-tag ${photo.is_composite ? 'photo-tag--composite' : 'photo-tag--real'}">${esc(photo.tag)}</span>
                  <img src="${esc(photo.src)}" alt="${esc(photo.caption)}" data-lightbox-src="${esc(photo.src)}" data-lightbox-cap="${esc(photo.caption)}" />
                  <p class="photo-caption">${esc(photo.caption)}</p>
                  <p class="photo-credit">${
                    photo.source_url && photo.source_url.startsWith('http')
                      ? `<a href="${esc(photo.source_url)}" target="_blank" rel="noopener noreferrer">${esc(photo.credit)}</a>`
                      : esc(photo.credit)
                  }</p>
                  ${photo.note ? `<p class="grok-photo-note">${esc(photo.note)}</p>` : ''}
                </div>`
              )
              .join('')}
          </div>
        </section>
      `;
    } else if (d.photo_sync_status === 'awaiting_photo_upload') {
      photosHtml = `
        <div class="photo-awaiting-notice">
          <strong>📷 圖檔同步狀態：</strong>Day ${d.day} 嘅文字原稿與底相出處已 100% 原字歸檔；待 Grok Bot 將 Day ${d.day} 原圖檔上載至 Drive <code>GrokBot_Only_Hub/蛋蛋ちゃん/相片/2027-02/</code> 後會自動掛載顯示，絕不憑空重畫。
        </div>
      `;
    }

    const sectionCardTone = {
      tips_for_chad: 'md-section-card--tips',
      reflection: 'md-section-card--oat',
      tbd: 'md-section-card--oat',
      sources: 'md-section-card--oat',
      travel_db_summary: 'md-section-card--oat'
    };

    const pillTone = {
      outfit: 'pill-heading--pine',
      timeline: 'pill-heading--mustard',
      tips_for_chad: 'pill-heading--pine',
      reflection: 'pill-heading--mustard',
      preview_or_summary: 'pill-heading--mist',
      photos: 'pill-heading--mist',
      travel_db_summary: 'pill-heading--pine',
      tbd: 'pill-heading--mist',
      sources: 'pill-heading--mist',
      basic_info: 'pill-heading--mist'
    };

    const sectionsHtml = (d.sections || [])
      .map((sec) => {
        const cardCls = sectionCardTone[sec.kind] || '';
        const headCls = pillTone[sec.kind] || 'pill-heading--pine';
        const extraAction =
          sec.kind === 'travel_db_summary'
            ? `<button type="button" class="btn btn--sm btn--primary" data-open-travel-db="1">開啟可搜尋旅遊 Database →</button>`
            : '';
        const swatchInsert = sec.kind === 'outfit' ? swatchesHtml : '';
        return `
          <article class="md-section-card ${cardCls}">
            <div class="md-section-head">
              <div class="pill-heading ${headCls}" style="margin-bottom:0;">${esc(sec.heading)}</div>
              ${extraAction}
            </div>
            ${swatchInsert}
            <div class="md-prose">${renderMarkdownBlock(sec.markdown)}</div>
          </article>
        `;
      })
      .join('');

    diaryRoot.innerHTML = `
      <div class="section-eyebrow">DAY ${d.day} · GROK BOT VERBATIM ARCHIVE (${esc(d.content_version || 'r1')})</div>
      <div class="verbatim-lock-bar">
        <div class="verbatim-lock-meta">
          <span class="status-badge status-badge--moss">✓ 原文一字不改歸檔</span>
          <span>SHA-256: <code>${esc(shaShort)}</code></span>
          <span>來源檔：<code>${esc(d.raw_archive_path || '')}</code></span>
        </div>
        <div class="verbatim-lock-actions">
          ${
            d.raw_archive_path
              ? `<a class="btn btn--sm" href="./${esc(d.raw_archive_path)}" target="_blank" rel="noopener noreferrer">檢視原始 .md</a>`
              : ''
          }
          ${
            d.grok_page_url && d.grok_page_url.startsWith('http')
              ? `<a class="btn btn--sm" href="${esc(d.grok_page_url)}" target="_blank" rel="noopener noreferrer">Grok 原版 Page</a>`
              : ''
          }
          <button type="button" class="btn btn--sm" id="btn-copy-raw-md">複製原稿 Markdown</button>
        </div>
      </div>

      ${photosHtml}

      <div class="md-section-stack">
        ${sectionsHtml}
      </div>
    `;

    diaryRoot.querySelectorAll('[data-lightbox-src]').forEach((img) => {
      img.addEventListener('click', () => openLightbox(img.dataset.lightboxSrc, img.dataset.lightboxCap));
    });

    diaryRoot.querySelectorAll('[data-copy-hex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        copyText(btn.dataset.copyHex, `已複製穿搭色碼 ${btn.dataset.copyHex}`);
      });
    });

    diaryRoot.querySelectorAll('[data-open-travel-db]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.viewMode = 'travel-db';
        renderViewModeBar();
        renderTravelDatabase();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    const copyRawBtn = document.getElementById('btn-copy-raw-md');
    if (copyRawBtn) {
      copyRawBtn.addEventListener('click', () => {
        copyText(d.raw_markdown_body || '', `已複製 Day ${d.day}（${d.content_version || 'r1'}）完整原稿 Markdown`);
      });
    }
  }

  function renderDiaryEntries() {
    const engine = state.engine;
    const dna = engine.data.immutable_dna;
    const curRev = engine.getCurrentRevision();
    const d = state.diary;
    const diaryRoot = document.getElementById('diary-root');

    if (d.render_mode === 'grok_verbatim_markdown') {
      renderVerbatimGrokDay(d, diaryRoot);
      return;
    }

    if (d.awaiting_grok_drop) {
      const r = d.route_info || {};
      const latestDay = state.daysIndex?.default_day || 9;
      diaryRoot.innerHTML = `
        <div class="section-eyebrow">DAY ${state.currentDayNum} · AWAITING GROK BOT ORIGINAL DROP</div>
        <div class="awaiting-drop-card">
          <h3>Day ${state.currentDayNum} 原稿收錄位（等待蛋蛋 Grok Bot 補傳）</h3>
          <p style="margin:0;font-size:0.86rem;color:var(--ink-charcoal);">
            根據 <strong>v4.3 永久閉環協議</strong>，Grok Bot 蛋蛋係唯一旅行手帳作者，Antigravity 嚴禁代寫或捏造內容。呢一頁已經按 Day 1 起連續時間軸預留好位置，一收到原稿即完整收錄！
          </p>
          <div class="awaiting-drop-meta">
            <div><strong>路線紀錄：</strong>${esc(r.route || d.meta.route_summary)}</div>
            <div><strong>當晚落腳：</strong>${esc(r.stay || '依 Grok Bot 蛋蛋原稿為準')}</div>
            <div><strong>收件目錄：</strong><code>GrokBot_Only_Hub/蛋蛋ちゃん/手帳日記/2027-02/</code></div>
            <div><strong>相片本地化路徑：</strong><code>assets/grok-days/day${String(state.currentDayNum).padStart(2, '0')}/</code></div>
          </div>
          <div class="awaiting-actions">
            <button type="button" class="btn btn--primary btn--sm" data-quick-day="${latestDay}">前往最新 Day ${latestDay} 原稿</button>
            <button type="button" class="btn btn--sm" data-quick-day="1">由 Day 1 開始睇</button>
          </div>
        </div>
      `;
      diaryRoot.querySelectorAll('[data-quick-day]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const td = Number(btn.dataset.quickDay);
          await loadDayData(td);
          state.engine.updateBrowserUrl({ day: td, includeRev: false });
          renderAll();
        });
      });
      return;
    }

    const entriesHtml = d.entries
      .map((entry) => {
        const starsHtml = entry.stars
          ? `<div class="stars-row" aria-label="${entry.stars} out of 5 stars">
               <span>${'★'.repeat(entry.stars)}${'☆'.repeat(5 - entry.stars)}</span>
               <span class="stars-label">蛋蛋心水度</span>
             </div>`
          : '';

        const spotArtHtml =
          entry.spot_art && window.DanDanSpotArt
            ? `<div class="spot-art-box">${window.DanDanSpotArt.render(entry.spot_art)}</div>`
            : '';

        const secretTipHtml = entry.secret_tip
          ? `
            <button type="button" class="secret-tip-btn" data-toggle-secret="secret-${esc(entry.id)}">
              ✨ 點我睇蛋蛋偷偷話
            </button>
            <div class="secret-tip-box" id="secret-${esc(entry.id)}">${esc(entry.secret_tip)}</div>
          `
          : '';

        const memoHtml =
          entry.memo && entry.memo.length
            ? `<div class="memo-list">
                 ${entry.memo
                   .map(
                     (item) => `
                     <div class="memo-row">
                       <span class="memo-k">${esc(item.k)}</span>
                       <span class="memo-v">${esc(item.v)}</span>
                     </div>`
                   )
                   .join('')}
               </div>`
            : '';

        return `
          <article class="diary-card">
            <div class="diary-head">
              <span class="diary-badge diary-badge--${esc(entry.badge_tone)}">${esc(entry.badge)}</span>
              <span class="diary-time">${esc(entry.time)}</span>
            </div>
            <div class="diary-title-row">
              <div style="min-width:0;flex:1 1 0;">
                <h3 class="diary-title">${esc(entry.title)}</h3>
                ${starsHtml}
              </div>
              ${spotArtHtml}
            </div>
            <p class="diary-body">${esc(entry.body)}</p>
            <div class="speech-bubble-row">
              <div class="speech-bubble">${esc(entry.speech)}</div>
              <div class="mini-avatar-wrap">
                ${window.DanDanChibi.renderMiniAvatar(dna, curRev, entry.expression || 'happy')}
              </div>
            </div>
            ${secretTipHtml}
            ${renderPhotoCard(entry.photo)}
            ${renderPhotoCard(entry.second_photo)}
            ${memoHtml}
          </article>
        `;
      })
      .join('');

    const tipsHtml = `
      <div class="sticky-card">
        <div class="pill-heading pill-heading--pine" style="margin-bottom:8px;">${esc(t('tips_title'))}</div>
        <ul>
          ${d.winter_tips
            .map((tip) => `<li><strong>${esc(tip.k)}：</strong>${esc(tip.v)}</li>`)
            .join('')}
        </ul>
      </div>
    `;

    const bonusHtml = `
      <div class="bonus-grid">
        ${d.bonus_cards
          .map(
            (card) => `
            <div class="bonus-card">
              <span class="tag-chip tag-chip--mist" style="margin-bottom:8px;display:inline-block;">${esc(card.badge)}</span>
              <h4 style="margin:0 0 6px;font-size:0.95rem;">${esc(card.title)}</h4>
              <p style="margin:0 0 8px;font-size:0.84rem;">${esc(card.desc)}</p>
              <p style="margin:0;font-size:0.76rem;color:var(--ink-muted);">${esc(card.note)}</p>
            </div>`
          )
          .join('')}
      </div>
    `;

    const weeklyReview = state.growthLog?.weekly_reviews?.[0];
    const weeklyReviewHtml = weeklyReview
      ? `
        <div class="review-card">
          <div class="pill-heading pill-heading--pine" style="margin-bottom:8px;">本週日記成長復盤（${esc(weeklyReview.period)}）</div>
          <ul style="margin:0 0 10px;padding-left:18px;font-size:0.84rem;">
            ${weeklyReview.lessons_learned.map((l) => `<li style="margin-bottom:5px;">${esc(l)}</li>`).join('')}
          </ul>
          <p style="margin:0;font-size:0.82rem;color:var(--accent-pine);font-weight:600;">性格歷練成長：${esc(weeklyReview.personality_growth)}</p>
        </div>
      `
      : '';

    const reflectionHtml = `
      <div class="diary-card" style="margin-top:16px;">
        <div class="pill-heading pill-heading--mustard">${esc(t('reflection_title'))}</div>
        <ol style="margin:0;padding-left:20px;font-size:0.88rem;">
          ${d.reflections.map((r) => `<li style="margin-bottom:6px;">${esc(r)}</li>`).join('')}
        </ol>
      </div>
    `;

    const bedtimeHtml = `
      <article class="diary-card" style="margin-top:16px;">
        <div class="diary-head">
          <span class="diary-badge diary-badge--mist">晚安</span>
          <span class="diary-time">${esc(d.bedtime.time)}</span>
        </div>
        <h3 class="diary-title">${esc(d.bedtime.title)}</h3>
        <p class="diary-body">${esc(d.bedtime.body)}</p>
        <div class="speech-bubble-row">
          <div class="speech-bubble">${esc(d.bedtime.speech)}</div>
          <div class="mini-avatar-wrap">
            ${window.DanDanChibi.renderMiniAvatar(dna, curRev, d.bedtime.expression)}
          </div>
        </div>
        <div class="bedtime-wrap">
          ${window.DanDanChibi.renderSleepingChibi(dna, curRev)}
          <span style="font-size:0.74rem;color:var(--ink-muted);">${esc(d.bedtime.pajama_label || '睡衣晚安')} · 鎖定銀灰鮑伯頭 (${esc(dna.hair.color_hex)})</span>
        </div>
      </article>
    `;

    const tomorrowHtml = `
      <div class="sticky-card" style="margin-top:16px;">
        <div class="pill-heading" style="background:rgba(196,91,77,0.14);border-color:rgba(196,91,77,0.34);color:var(--accent-terracotta);margin-bottom:8px;">
          ${esc(d.tomorrow_preview.title)}
        </div>
        <p style="margin:0 0 8px;font-size:0.84rem;font-weight:700;color:var(--accent-terracotta);">${esc(d.tomorrow_preview.warning)}</p>
        <ul>
          ${d.tomorrow_preview.items.map((item) => `<li>${esc(item)}</li>`).join('')}
        </ul>
        <p style="margin:10px 0 0;text-align:right;font-size:0.8rem;color:var(--ink-muted);">${esc(d.tomorrow_preview.signoff)}</p>
      </div>
    `;

    diaryRoot.innerHTML = `
      <div class="section-eyebrow">DAY ${state.currentDayNum} · XINJIANG WINTER TECHO</div>
      <h2 class="section-title">${esc(t('diary_title'))}</h2>
      <div class="diary-stack">${entriesHtml}</div>
      <div style="margin-top:16px;">${tipsHtml}</div>
      ${bonusHtml}
      ${weeklyReviewHtml}
      ${reflectionHtml}
      ${bedtimeHtml}
      ${tomorrowHtml}
    `;

    // Wire Secret Tip Toggles & Photo Lightbox
    diaryRoot.querySelectorAll('[data-toggle-secret]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const box = document.getElementById(btn.dataset.toggleSecret);
        if (box) box.classList.toggle('is-open');
      });
    });

    diaryRoot.querySelectorAll('[data-lightbox-src]').forEach((img) => {
      img.addEventListener('click', () => openLightbox(img.dataset.lightboxSrc, img.dataset.lightboxCap));
    });
  }

  function renderFooter() {
    const m = state.diary.meta;
    const dna = state.engine.data.immutable_dna;
    const ageInfo = state.engine.getLivingAge();
    document.getElementById('footer-root').innerHTML = `
      <div class="footer-sync-bar">
        <span class="status-badge status-badge--moss" id="footer-date-sync">${esc(t('footer_sync_label'))}：${esc(m.updated_date)}</span>
        <span class="status-badge status-badge--mist">資料實景查證：${esc(m.verified_date)}</span>
        <span class="status-badge status-badge--mustard">永久人物 ID：?id=${esc(dna.id)} · ${esc(ageInfo.displayAgeText)}</span>
      </div>
      <p style="margin:0;">
        蛋蛋ちゃん（${esc(dna.name_en)}）係用戶原創成長型角色（11 月 2 日出生，現齡 ${esc(ageInfo.displayAgeText)}，未滿 18 歲唔飲酒，隨真實時間成長至 20 歲定型）。
        本手帳依 <strong>v4.2 三引擎不可篡改閉環</strong>運行：唯收錄 <strong>Grok Bot 蛋蛋</strong>實寫原稿（一字不改 SHA-256 歸檔，絕不代寫）並自動抽取 <code>data/travel-database.json</code>；官方基準原圖僅存後台 <code>assets/canon/</code> 供 AI 生圖鎖臉用，前台純粹閱讀。
        雙雲端即時大腦同步備份於 <code>canon-kit/DANDAN_SYNC_SNAPSHOT_LIVE.md</code> 及 Google Drive <code>AI_Command_Hub/DanDan_01_Canon_Backup/</code>。
      </p>
    `;
  }

  /* ---------- Modals ---------- */
  function openAddRevisionModal() {
    const engine = state.engine;
    const nextId = engine.suggestNextRevisionId();
    const cur = engine.getCurrentRevision();
    document.getElementById('input-rev-id').value = nextId;
    document.getElementById('input-rev-title').value = `${nextId} 後期光影與微特徵精修版`;
    document.getElementById('input-rev-url').value = '';
    document.getElementById('input-rev-outer').value = cur.outfit.outerwear;
    document.getElementById('input-rev-top').value = cur.outfit.top;
    document.getElementById('input-rev-accessories').value = cur.outfit.accessories;
    document.getElementById('input-rev-lighting').value = cur.rendering_craft.lighting;
    document.getElementById('input-rev-summary').value = `新增 ${nextId} 漸進美化版本（主連結 ?id=dandan_01 維持不變）`;
    document.getElementById('modal-add-rev').classList.add('is-open');
  }

  function openJsonModal() {
    document.getElementById('input-json-editor').value = state.engine.exportJsonString();
    document.getElementById('json-error-msg').textContent = '';
    document.getElementById('modal-json').classList.add('is-open');
  }

  async function openCloudKitModal() {
    const modal = document.getElementById('modal-cloud-kit');
    const pre = document.getElementById('cloud-skill-preview');
    modal.classList.add('is-open');
    try {
      const res = await fetch('./canon-kit/DANDAN_PORTABLE_SKILL.md', { cache: 'no-store' });
      pre.value = res.ok ? await res.text() : '請前往 GitHub canon-kit/DANDAN_PORTABLE_SKILL.md 檢視完整內容。';
    } catch (_e) {
      pre.value = '請前往 https://chadchap.github.io/dandan-xinjiang-techo/canon-kit/DANDAN_PORTABLE_SKILL.md';
    }
  }

  function closeModals() {
    document.querySelectorAll('.modal-backdrop, .lightbox-backdrop').forEach((el) => el.classList.remove('is-open'));
  }

  function bindGlobalModals() {
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', closeModals);
    });

    const lightbox = document.getElementById('photo-lightbox');
    if (lightbox) {
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeModals();
      });
    }

    document.getElementById('btn-fill-broken-url').addEventListener('click', () => {
      document.getElementById('input-rev-url').value = 'https://invalid-asset-test.example/dandan-v22-broken.jpg';
    });

    document.getElementById('form-add-rev').addEventListener('submit', (e) => {
      e.preventDefault();
      const newRev = state.engine.addRevision({
        revision_id: document.getElementById('input-rev-id').value,
        title: document.getElementById('input-rev-title').value,
        portrait_url: document.getElementById('input-rev-url').value,
        outerwear: document.getElementById('input-rev-outer').value,
        top: document.getElementById('input-rev-top').value,
        accessories: document.getElementById('input-rev-accessories').value,
        lighting: document.getElementById('input-rev-lighting').value,
        summary: document.getElementById('input-rev-summary').value
      });
      state.diffAfterId = newRev.revision_id;
      closeModals();
      renderAll();
      showToast(`已新增並切換至 ${newRev.revision_id}（主連結 ?id=dandan_01 保持不變）`);
    });

    document.getElementById('btn-apply-json').addEventListener('click', () => {
      const raw = document.getElementById('input-json-editor').value;
      const errEl = document.getElementById('json-error-msg');
      try {
        const res = state.engine.importJsonString(raw);
        errEl.textContent = '';
        state.diffAfterId = state.engine.getCurrentRevision().revision_id;
        closeModals();
        renderAll();
        if (res.warnings.length) {
          showToast(`已匯入 JSON（已自動鎖回 Canon DNA：${res.warnings[0]}）`);
        } else {
          showToast('已套用 CHARACTER_DATA JSON，畫面即時更新');
        }
      } catch (err) {
        errEl.textContent = `JSON 格式錯誤：${err.message}`;
      }
    });

    document.getElementById('input-json-file').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        document.getElementById('input-json-editor').value = String(reader.result || '');
      };
      reader.readAsText(file, 'utf-8');
    });

    const copySkillBtn = document.getElementById('btn-copy-portable-skill');
    if (copySkillBtn) {
      copySkillBtn.addEventListener('click', () => {
        const val = document.getElementById('cloud-skill-preview').value;
        copyText(val, '已複製 DANDAN_PORTABLE_SKILL.md，可直接貼入 Grok Bot / Gemini / Claude！');
      });
    }
  }

  function renderViewModeBar() {
    const diarySheet = document.getElementById('diary-sheet-root');
    const dayNav = document.getElementById('day-nav-root');
    const dbRoot = document.getElementById('travel-db-root');
    const isDb = state.viewMode === 'travel-db';

    document.querySelectorAll('[data-view-mode]').forEach((btn) => {
      const active = btn.dataset.viewMode === state.viewMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (diarySheet) diarySheet.style.display = isDb ? 'none' : '';
    if (dayNav) dayNav.style.display = isDb ? 'none' : '';
    if (dbRoot) dbRoot.style.display = isDb ? '' : 'none';
  }

  function buildChecklistMarkdown(filteredItems, metaLabel) {
    const maxDay = (state.daysIndex?.default_day) || 9;
    const lines = [
      `# DanDan 新疆實戰行程＆避雷清單（${metaLabel}）`,
      `- 匯出時間：${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
      `- 筆數：共 ${filteredItems.length} 筆（來源：Grok Bot 蛋蛋 Day 1–${maxDay} 原汁原味歸檔）`,
      ''
    ];
    const byCity = {};
    filteredItems.forEach((item) => {
      const c = item.rec.city || '其他';
      if (!byCity[c]) byCity[c] = [];
      byCity[c].push(item);
    });
    Object.keys(byCity).forEach((city) => {
      lines.push(`## 📍 ${city}（${byCity[city].length} 筆）`);
      byCity[city].forEach(({ group, rec }) => {
        const title = rec.name || rec.title || rec.route || rec.id;
        const sevPrefix = rec.is_pitfall
          ? rec.pitfall_severity === 'high'
            ? '【⚠️ 高危避雷】'
            : '【⚡ 實戰提醒】'
          : '';
        const parts = [];
        if (rec.price && rec.price !== '待補') parts.push(`價錢：${rec.price}`);
        if (rec.hours && rec.hours !== '待補') parts.push(`時間：${rec.hours}`);
        if (rec.address && rec.address !== '待補') parts.push(`地址：${rec.address}`);
        if (rec.tips_or_pitfalls && rec.tips_or_pitfalls !== '待補') parts.push(`備註：${rec.tips_or_pitfalls}`);
        lines.push(`- [ ] ${sevPrefix}[Day ${rec.source_day || rec.day} · ${group.badge}] **${title}**${parts.length ? ` — ${parts.join('｜')}` : ''}`);
      });
      lines.push('');
    });
    return lines.join('\n').trim() + '\n';
  }

  function renderTravelDatabase() {
    const root = document.getElementById('travel-db-root');
    if (!root) return;
    const db = state.travelDb;
    if (!db) {
      root.innerHTML = `<div class="disclaimer-box">暫時未能讀取 <code>data/travel-database.json</code>。</div>`;
      return;
    }

    const q = String(state.dbQuery || '').trim().toLowerCase();
    const activeCat = state.dbCategory || 'all';
    const activeCity = state.dbCity || 'all';
    const pitfallOnly = Boolean(state.dbPitfallOnly);
    const pitfallHighOnly = Boolean(state.dbPitfallHighOnly);
    const includedDays = (db.source_coverage?.included_grok_days || []).map((d) => `Day ${d.day}`).join('、') || '暫無';
    const excludedPilots = (db.source_coverage?.excluded_pilot_days || []).map((d) => `Day ${d.day} 試演繹`).join('、');

    const recordSets = [
      { cat: 'destinations', badge: '地區路線', tone: 'mist', items: db.destinations || [] },
      { cat: 'restaurants', badge: '餐廳美食', tone: 'terracotta', items: db.restaurants || [] },
      { cat: 'hotels', badge: '酒店住宿', tone: 'pine', items: db.hotels || [] },
      { cat: 'attractions', badge: '景點實景', tone: 'moss', items: db.attractions || [] },
      { cat: 'packing_and_tips', badge: '穿搭避雷', tone: 'mustard', items: db.packing_and_tips || [] }
    ];

    const cityList = (db.city_index || []).length
      ? db.city_index
      : (() => {
          const counts = {};
          recordSets.forEach((g) => {
            g.items.forEach((r) => {
              const c = r.city || '其他';
              if (!counts[c]) counts[c] = { city: c, count: 0, pitfall_count: 0 };
              counts[c].count += 1;
              if (r.is_pitfall) counts[c].pitfall_count += 1;
            });
          });
          return Object.values(counts);
        })();

    // Collect matching items across combinatorial filters
    const filteredEntries = [];
    recordSets.forEach((group) => {
      if (activeCat !== 'all' && activeCat !== group.cat) return;
      group.items.forEach((rec) => {
        if (activeCity !== 'all' && (rec.city || '其他') !== activeCity) return;
        if (pitfallOnly && !rec.is_pitfall) return;
        if (pitfallOnly && pitfallHighOnly && rec.pitfall_severity !== 'high') return;
        const hay = JSON.stringify(rec).toLowerCase();
        if (q && !hay.includes(q)) return;
        filteredEntries.push({ group, rec });
      });
    });

    // When pitfall mode is ON, sort high-severity pitfalls first
    if (pitfallOnly) {
      filteredEntries.sort((a, b) => {
        const ra = a.rec.pitfall_severity === 'high' ? 0 : 1;
        const rb = b.rec.pitfall_severity === 'high' ? 0 : 1;
        if (ra !== rb) return ra - rb;
        return (a.rec.source_day || 0) - (b.rec.source_day || 0);
      });
    }

    const cats = [
      { key: 'all', label: `全部 (${db.stats?.total_records || 0})` },
      { key: 'destinations', label: `🗺️ 地區路線 (${db.stats?.destinations || 0})` },
      { key: 'restaurants', label: `🍜 餐廳美食 (${db.stats?.restaurants || 0})` },
      { key: 'hotels', label: `🏨 酒店住宿 (${db.stats?.hotels || 0})` },
      { key: 'attractions', label: `🏔️ 景點實景 (${db.stats?.attractions || 0})` },
      { key: 'packing_and_tips', label: `🎒 穿搭貼士 (${db.stats?.packing_and_tips || 0})` }
    ];

    const isFiltered = activeCat !== 'all' || activeCity !== 'all' || pitfallOnly || Boolean(q);
    const activeFilterBits = [];
    if (activeCity !== 'all') activeFilterBits.push(`城市：${activeCity}`);
    if (pitfallOnly) activeFilterBits.push(pitfallHighOnly ? '高危避雷專用' : '全部避雷專用');
    if (activeCat !== 'all') {
      const foundCat = cats.find((c) => c.key === activeCat);
      if (foundCat) activeFilterBits.push(foundCat.label.replace(/\s*\(\d+\)$/, ''));
    }
    if (q) activeFilterBits.push(`關鍵字「${state.dbQuery}」`);
    const maxDay = state.daysIndex?.default_day || 9;
    const filterSummaryLabel = activeFilterBits.length ? activeFilterBits.join(' ＋ ') : `全部 Day 1–${maxDay}`;

    const cards = filteredEntries.map(({ group, rec }) => {
      const title = rec.name || rec.title || rec.route || rec.id;
      let rows = [];
      if (group.cat === 'destinations') {
        rows = [
          ['地區', rec.region],
          ['路線', rec.route],
          ['交通', rec.road_and_transport],
          ['價錢', rec.price],
          ['天氣', rec.weather],
          ['避雷／貼士', rec.tips_or_pitfalls],
          ['核實狀態', rec.verified_status]
        ];
      } else if (group.cat === 'restaurants') {
        rows = [
          ['餐別', `${rec.meal_type || ''} · ${rec.region || ''}`],
          ['地址', rec.address],
          ['電話', rec.phone],
          ['招牌菜', rec.signature_dishes],
          ['價錢', rec.price],
          ['營業時間', rec.hours],
          ['避雷／貼士', rec.tips_or_pitfalls],
          ['核實狀態', rec.verified_status]
        ];
      } else if (group.cat === 'hotels') {
        rows = [
          ['地區', rec.region],
          ['房型', rec.room_type],
          ['價錢', rec.price],
          ['暖氣設施', rec.heating_and_facilities],
          ['避雷／貼士', rec.tips_or_pitfalls],
          ['核實狀態', rec.verified_status]
        ];
      } else if (group.cat === 'attractions') {
        rows = [
          ['類別', `${rec.category || ''} · ${rec.region || ''}`],
          ['地址', rec.address],
          ['門票／價錢', rec.price || rec.ticket_price],
          ['開放時間', rec.hours || rec.best_time],
          ['交通', rec.transport],
          ['避雷／貼士', rec.tips_or_pitfalls],
          ['核實狀態', rec.verified_status]
        ];
      } else {
        rows = [
          ['分類', `${rec.category || ''} · ${rec.region || ''}`],
          ['價錢', rec.price],
          ['氣溫', rec.temp_range],
          ['避雷／詳情', rec.tips_or_pitfalls || rec.detail],
          ['核實狀態', rec.verified_status]
        ];
      }

      const kvHtml = rows
        .filter((r) => r[1] && String(r[1]).trim())
        .map(
          (r) => `
          <div class="db-kv-row">
            <span class="db-kv-k">${esc(r[0])}</span>
            <span class="db-kv-v">${esc(r[1])}</span>
          </div>`
        )
        .join('');

      const mapsBtn =
        rec.maps_url && rec.maps_url.startsWith('http')
          ? `<a class="btn btn--sm" href="${esc(rec.maps_url)}" target="_blank" rel="noopener noreferrer">Google Maps</a>`
          : '';
      const srcDay = rec.source_day || rec.day;
      const cardExtraCls = rec.is_pitfall
        ? rec.pitfall_severity === 'high'
          ? 'db-record-card--pitfall-high'
          : 'db-record-card--pitfall-caution'
        : '';

      const pitfallTagsHtml = rec.is_pitfall
        ? `<div class="db-pitfall-tags">
             <span class="db-pitfall-tag ${rec.pitfall_severity === 'high' ? '' : 'db-pitfall-tag--caution'}">
               ${rec.pitfall_severity === 'high' ? '⚠️ 高危避雷' : '⚡ 實戰提醒'}
             </span>
             ${(rec.pitfall_tags || [])
               .map(
                 (pt) =>
                   `<span class="db-pitfall-tag ${rec.pitfall_severity === 'high' ? '' : 'db-pitfall-tag--caution'}">${esc(pt)}</span>`
               )
               .join('')}
           </div>`
        : '';

      return `
        <article class="db-record-card ${cardExtraCls}">
          <div class="db-record-head">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="diary-badge diary-badge--${group.tone}">${esc(group.badge)}</span>
              ${rec.city ? `<span class="status-badge status-badge--moss">📍 ${esc(rec.city)}</span>` : ''}
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="status-badge status-badge--mist">${esc(rec.day_label || `Day ${srcDay}`)} · ${esc(rec.date || '')}</span>
              ${mapsBtn}
              <button type="button" class="btn btn--sm" data-db-jump-day="${srcDay}">睇原文 Day ${srcDay}</button>
            </div>
          </div>
          <h3 class="db-record-title">${esc(title)}</h3>
          ${pitfallTagsHtml}
          <div class="db-kv-list">${kvHtml}</div>
        </article>
      `;
    });

    const totalPitfalls = db.stats?.pitfalls || 0;
    const highPitfalls = db.stats?.high_pitfalls || 0;

    root.innerHTML = `
      <div class="washi-tape-row">
        <span class="washi-strip washi-strip--pine" aria-hidden="true"></span>
        <span class="date-sync-pill">v4.3 旅遊 Database · 更新 ${esc(db.generated_at_bkk)} (BKK)</span>
        <span class="washi-strip washi-strip--mustard" aria-hidden="true"></span>
      </div>

      <div class="section-eyebrow">PERSONAL TRAVEL DATABASE · CITY &amp; PITFALL INDEXED</div>
      <h2 class="section-title">
        <span>Chad 個人旅遊 Database</span>
        <span class="status-badge status-badge--moss">純真實原稿（已收錄 ${esc(includedDays)}）</span>
      </h2>

      <div class="disclaimer-box">
        本資料庫由 <strong>Grok Bot 蛋蛋</strong>不可篡改歸檔原稿自動抽取（<code>data/travel-database.json</code>），已建立 <strong>${cityList.length} 個城市索引</strong>＋<strong>${totalPitfalls} 項實戰避雷標記</strong>（含 ${highPitfalls} 項硬性停業／封路高危避雷），篩選後可一鍵複製或匯出成真實行程清單。
        ${excludedPilots ? `已自動排除試驗版（${esc(excludedPilots)}）。` : ''}
      </div>

      <div class="db-toolbar">
        <input type="search" class="db-search-input" id="db-search-input" value="${esc(state.dbQuery || '')}" placeholder="搜尋城市、酒店、餐廳、價錢、避雷（例：賽里木湖、大盤雞、椒麻雞、果子溝、金陵）…" />
        <a class="btn btn--sm" href="./data/travel-database.json" target="_blank" rel="noopener noreferrer">JSON API</a>
        <button type="button" class="btn btn--sm" id="btn-copy-checklist-md">📋 複製清單 (MD)</button>
        <button type="button" class="btn btn--sm" id="btn-export-checklist-md">⬇️ 匯出清單 (.md)</button>
        <button type="button" class="btn btn--sm btn--primary" id="btn-export-travel-db">${isFiltered ? `匯出篩選 JSON (${filteredEntries.length})` : '匯出全部 JSON'}</button>
      </div>

      <!-- City Quick-Filter Bar -->
      <div class="db-filter-group">
        <div class="db-filter-group-label">
          <span>🏙️ 按城市快速篩選（可疊加「避雷專用」與分類）</span>
          ${isFiltered ? `<button type="button" class="btn btn--sm" id="btn-reset-db-filters">清除所有篩選</button>` : ''}
        </div>
        <div class="db-filter-row" role="group" aria-label="按城市快速篩選" style="margin-bottom:4px;">
          <button type="button" class="db-city-pill ${activeCity === 'all' ? 'is-active' : ''}" data-db-city="all">
            全部城市 (${pitfallOnly ? totalPitfalls : db.stats?.total_records || 0})
          </button>
          ${cityList
            .map(
              (c) => `
              <button type="button" class="db-city-pill ${activeCity === c.city ? 'is-active' : ''}" data-db-city="${esc(c.city)}">
                📍 ${esc(c.city)} (${pitfallOnly ? c.pitfall_count : c.count})
              </button>`
            )
            .join('')}
        </div>
      </div>

      <!-- Dedicated Pitfall Mode + Category Filters -->
      <div class="db-filter-group">
        <div class="db-filter-group-label">
          <span>🗂️ 分類與避雷開關</span>
        </div>
        <div class="db-filter-row" role="group" aria-label="資料庫分類與避雷篩選">
          <button type="button"
                  class="db-pitfall-pill ${pitfallOnly ? 'is-active' : ''}"
                  id="btn-toggle-pitfall"
                  aria-pressed="${pitfallOnly}">
            ⚠️ 避雷專用 (${totalPitfalls})
          </button>
          ${
            pitfallOnly
              ? `<button type="button"
                         class="db-pitfall-subpill ${pitfallHighOnly ? 'is-active' : ''}"
                         id="btn-toggle-pitfall-high"
                         aria-pressed="${pitfallHighOnly}">
                   🔥 只睇硬性高危 (${highPitfalls})
                 </button>`
              : ''
          }
          ${cats
            .map(
              (c) => `
              <button type="button" class="db-filter-pill ${activeCat === c.key ? 'is-active' : ''}" data-db-cat="${c.key}">
                ${esc(c.label)}
              </button>`
            )
            .join('')}
        </div>
      </div>

      <div class="db-active-summary" id="db-active-summary">
        <span>現正顯示：<strong>${esc(filterSummaryLabel)}</strong> — 共 <strong>${filteredEntries.length}</strong> 筆紀錄</span>
        <span style="font-size:0.73rem;color:var(--ink-muted);">點「📋 複製清單」即可直接貼去 Notes / WhatsApp / LINE</span>
      </div>

      <div class="db-card-grid">
        ${cards.length ? cards.join('') : '<div class="awaiting-drop-card">未找到符合目前篩選條件嘅紀錄，試下切換城市、關閉避雷開關或清空搜尋詞。</div>'}
      </div>
    `;

    const searchInput = document.getElementById('db-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.dbQuery = e.target.value;
        renderTravelDatabase();
        const nextInput = document.getElementById('db-search-input');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
        }
      });
    }

    root.querySelectorAll('[data-db-city]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.dbCity = btn.dataset.dbCity;
        renderTravelDatabase();
      });
    });

    root.querySelectorAll('[data-db-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.dbCategory = btn.dataset.dbCat;
        renderTravelDatabase();
      });
    });

    const pitBtn = document.getElementById('btn-toggle-pitfall');
    if (pitBtn) {
      pitBtn.addEventListener('click', () => {
        state.dbPitfallOnly = !state.dbPitfallOnly;
        if (!state.dbPitfallOnly) state.dbPitfallHighOnly = false;
        renderTravelDatabase();
      });
    }

    const pitHighBtn = document.getElementById('btn-toggle-pitfall-high');
    if (pitHighBtn) {
      pitHighBtn.addEventListener('click', () => {
        state.dbPitfallHighOnly = !state.dbPitfallHighOnly;
        renderTravelDatabase();
      });
    }

    const resetFilterBtn = document.getElementById('btn-reset-db-filters');
    if (resetFilterBtn) {
      resetFilterBtn.addEventListener('click', () => {
        state.dbCity = 'all';
        state.dbCategory = 'all';
        state.dbPitfallOnly = false;
        state.dbPitfallHighOnly = false;
        state.dbQuery = '';
        renderTravelDatabase();
      });
    }

    root.querySelectorAll('[data-db-jump-day]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const td = Number(btn.dataset.dbJumpDay);
        state.viewMode = 'diary';
        await loadDayData(td);
        state.engine.updateBrowserUrl({ day: td, includeRev: false });
        renderAll();
      });
    });

    const copyMdBtn = document.getElementById('btn-copy-checklist-md');
    if (copyMdBtn) {
      copyMdBtn.addEventListener('click', () => {
        const md = buildChecklistMarkdown(filteredEntries, filterSummaryLabel);
        copyText(md, `已複製「${filterSummaryLabel}」實戰清單（${filteredEntries.length} 筆）`);
      });
    }

    const expMdBtn = document.getElementById('btn-export-checklist-md');
    if (expMdBtn) {
      expMdBtn.addEventListener('click', () => {
        const md = buildChecklistMarkdown(filteredEntries, filterSummaryLabel);
        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const slug = activeCity !== 'all' ? activeCity : pitfallOnly ? 'pitfalls' : 'all';
        a.href = url;
        a.download = `dandan_xinjiang_checklist_${slug}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(`已匯出 dandan_xinjiang_checklist_${slug}.md（${filteredEntries.length} 筆）`);
      });
    }

    const expBtn = document.getElementById('btn-export-travel-db');
    if (expBtn) {
      expBtn.addEventListener('click', () => {
        const payload = isFiltered
          ? {
              schema_version: db.schema_version,
              exported_at: new Date().toISOString(),
              active_filters: {
                city: activeCity,
                category: activeCat,
                pitfall_only: pitfallOnly,
                pitfall_high_only: pitfallHighOnly,
                query: state.dbQuery || ''
              },
              total_matched: filteredEntries.length,
              records: filteredEntries.map((x) => ({ _category: x.group.cat, ...x.rec }))
            }
          : db;
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const slug = isFiltered ? 'filtered' : 'full';
        a.href = url;
        a.download = `dandan_travel_database_${slug}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(`已匯出 dandan_travel_database_${slug}.json（${isFiltered ? filteredEntries.length : db.stats?.total_records || 0} 筆）`);
      });
    }
  }

  function renderAll() {
    renderLanguageSwitcher();
    renderCoverHero();
    renderViewModeBar();
    renderMultiDayNavigator();
    renderHeader();
    renderCharacterStudio();
    renderCloseupFeatureSection();
    renderOutfitSection();
    renderTimelineSection();
    renderRouteMapSection();
    renderDiaryEntries();
    renderTravelDatabase();
    renderFooter();
  }

  async function init() {
    try {
      const [charData, daysIndex, routePlan, growthLog, travelDb] = await Promise.all([
        window.DanDanEngine.loadJsonResource('./data/character-data.json', 'CHARACTER_DATA'),
        window.DanDanEngine.loadJsonResource('./data/days-index.json', 'DAYS_INDEX'),
        window.DanDanEngine.loadJsonResource('./data/route-plan-12days.json', 'ROUTE_PLAN'),
        window.DanDanEngine.loadJsonResource('./canon-kit/DANDAN_GROWTH_LOG.json', 'GROWTH_LOG').catch(() => null),
        window.DanDanEngine.loadJsonResource('./data/travel-database.json', 'TRAVEL_DATABASE').catch(() => null)
      ]);

      state.daysIndex = daysIndex;
      state.routePlan = routePlan;
      state.growthLog = growthLog;
      state.travelDb = travelDb;
      state.dbCategory = 'all';
      state.dbCity = 'all';
      state.dbPitfallOnly = false;
      state.dbPitfallHighOnly = false;
      state.dbQuery = '';
      state.engine = new window.DanDanEngine.CharacterEvolutionEngine(charData);
      state.selectedMilestoneAge = state.engine.getLivingAge().appearanceAge;

      const params = new URLSearchParams(window.location.search);
      state.viewMode = params.get('view') === 'travel-db' ? 'travel-db' : 'diary';
      if (params.get('city')) state.dbCity = params.get('city');
      if (params.get('pitfall') === '1' || params.get('pitfall') === 'true') state.dbPitfallOnly = true;
      if (params.get('pitfall') === 'high') {
        state.dbPitfallOnly = true;
        state.dbPitfallHighOnly = true;
      }

      const requestedDay = Number(params.get('day')) || daysIndex.default_day;
      await loadDayData(requestedDay);
      state.diffAfterId = state.engine.getCurrentRevision().revision_id;

      document.querySelectorAll('[data-view-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.viewMode = btn.dataset.viewMode;
          renderViewModeBar();
          if (state.viewMode === 'travel-db') renderTravelDatabase();
        });
      });

      window.__DANDAN_APP__ = {
        get engine() { return state.engine; },
        get data() { return state.engine.data; },
        get travelDb() { return state.travelDb; },
        get currentDay() { return state.currentDayNum; },
        get viewMode() { return state.viewMode; },
        get dbCity() { return state.dbCity; },
        get dbPitfallOnly() { return state.dbPitfallOnly; },
        loadDayData,
        renderAll
      };

      bindGlobalModals();
      renderAll();
    } catch (err) {
      document.getElementById('header-root').innerHTML = `
        <div class="disclaimer-box" style="color:var(--accent-terracotta);">
          載入 JSON 資料失敗：${esc(err.message)}
        </div>
      `;
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
