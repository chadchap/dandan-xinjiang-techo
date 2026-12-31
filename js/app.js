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

  const LANG_STORAGE_KEY = 'dandan_techo_lang_v1';
  const I18N_PACK = window.DANDAN_I18N || { UI: {}, DAY_SHORT_LABELS: {}, CITY_LABELS: {}, DOMAIN_LABELS: {}, DAY_DIGESTS: {} };
  const I18N = I18N_PACK.UI || {};

  const SAVED_DB_STORAGE_KEY = 'dandan_travel_db_saved_v1';

  function loadSavedLang() {
    try {
      const p = new URLSearchParams(window.location.search).get('lang');
      if (p && I18N[p]) return p;
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved && I18N[saved]) return saved;
    } catch (_err) {}
    return 'zh';
  }

  function loadSavedDbIds() {
    try {
      const raw = window.localStorage.getItem(SAVED_DB_STORAGE_KEY);
      if (!raw) return new Set();
      const arr = JSON.parse(raw);
      return new Set(Array.isArray(arr) ? arr.map(String) : []);
    } catch (_err) {
      return new Set();
    }
  }

  function persistSavedDbIds(idSet) {
    try {
      window.localStorage.setItem(SAVED_DB_STORAGE_KEY, JSON.stringify(Array.from(idSet || [])));
    } catch (_err) {}
  }

  const state = {
    engine: null,
    daysIndex: null,
    routePlan: null,
    growthLog: null,
    dayCache: {},
    i18nDayCache: {},
    i18nTravelDbCache: {},
    currentDayNum: 9,
    currentDayEntry: null,
    diary: null,
    lang: loadSavedLang(),
    diffBeforeId: 'v1.0',
    diffAfterId: null,
    selectedMilestoneAge: 15,
    indoorMode: false,
    roadmapOpen: false,
    coverCollapsed: false,
    coverMuted: true,
    coverPaused: false,
    coverRenderedState: null,
    dbDay: 'all',
    dbSavedOnly: false,
    savedDbIds: loadSavedDbIds()
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || (I18N.zh && I18N.zh[key]) || key;
  }

  function tf(key, vars) {
    let s = t(key);
    if (vars && typeof vars === 'object') {
      Object.keys(vars).forEach((k) => {
        s = s.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k] == null ? '' : vars[k]));
      });
    }
    return s;
  }

  function dayShortLabel(dayNum, fallback) {
    const map = I18N_PACK.DAY_SHORT_LABELS && I18N_PACK.DAY_SHORT_LABELS[Number(dayNum)];
    if (map && map[state.lang]) return map[state.lang];
    return fallback || '';
  }

  function cityLabel(rawCity) {
    const c = String(rawCity || '').trim();
    if (!c || state.lang === 'zh') return c;
    const map = I18N_PACK.CITY_LABELS && I18N_PACK.CITY_LABELS[c];
    return (map && map[state.lang]) || c;
  }

  function weekdayLabel(rawWd) {
    const w = String(rawWd || '').trim();
    if (!w || state.lang === 'zh') return w;
    const map = I18N_PACK.WEEKDAY_LABELS && I18N_PACK.WEEKDAY_LABELS[w];
    return (map && map[state.lang]) || w;
  }

  function roadmapEntryLocalized(d) {
    if (!d || state.lang === 'zh') return d;
    const tr = I18N_PACK.ROADMAP_I18N && I18N_PACK.ROADMAP_I18N[Number(d.day)] && I18N_PACK.ROADMAP_I18N[Number(d.day)][state.lang];
    if (!tr) return d;
    return {
      ...d,
      weekday: weekdayLabel(d.weekday),
      route: tr.route || d.route,
      stay: tr.stay || d.stay
    };
  }

  async function ensureDayTranslation(dayNum, langCode) {
    const lang = langCode || state.lang;
    const dNum = Number(dayNum);
    if (!lang || lang === 'zh' || !dNum || dNum > 9) return null;
    const key = `${lang}_${dNum}`;
    if (Object.prototype.hasOwnProperty.call(state.i18nDayCache, key)) {
      return state.i18nDayCache[key];
    }
    const pad = String(dNum).padStart(2, '0');
    try {
      const res = await fetch(`./data/i18n/day${pad}.${lang}.json?v=6.7`, { cache: 'default' });
      if (!res.ok) {
        state.i18nDayCache[key] = null;
        return null;
      }
      const data = await res.json();
      state.i18nDayCache[key] = data;
      return data;
    } catch (_err) {
      state.i18nDayCache[key] = null;
      return null;
    }
  }

  async function ensureTravelDbTranslation(langCode) {
    const lang = langCode || state.lang;
    if (!lang || lang === 'zh') return null;
    if (Object.prototype.hasOwnProperty.call(state.i18nTravelDbCache, lang)) {
      return state.i18nTravelDbCache[lang];
    }
    try {
      const res = await fetch(`./data/i18n/travel-db.${lang}.json?v=6.7`, { cache: 'default' });
      if (!res.ok) {
        state.i18nTravelDbCache[lang] = null;
        return null;
      }
      const data = await res.json();
      state.i18nTravelDbCache[lang] = data;
      return data;
    } catch (_err) {
      state.i18nTravelDbCache[lang] = null;
      return null;
    }
  }

  function getLocalizedDiary(d) {
    if (!d || state.lang === 'zh') return d;
    const key = `${state.lang}_${Number(d.day)}`;
    const tr = state.i18nDayCache[key];
    if (!tr) return d;
    const mergedMeta = tr.meta ? { ...(d.meta || {}), ...tr.meta } : d.meta;
    const mergedSections = Array.isArray(d.sections)
      ? d.sections.map((sec, idx) => {
          const ts = Array.isArray(tr.sections) ? tr.sections[idx] : null;
          if (!ts) return sec;
          return {
            ...sec,
            heading: ts.heading || sec.heading,
            markdown: ts.markdown || sec.markdown
          };
        })
      : d.sections;
    const mergedPhotos = Array.isArray(d.photos)
      ? d.photos.map((ph) => {
          const tp = tr.photos && ph.filename ? tr.photos[ph.filename] : null;
          if (!tp) return ph;
          return {
            ...ph,
            tag: tp.tag || ph.tag,
            caption: tp.caption || ph.caption
          };
        })
      : d.photos;
    return {
      ...d,
      __translated: true,
      meta: mergedMeta,
      sections: mergedSections,
      photos: mergedPhotos
    };
  }

  function getLocalizedTravelRecord(rec) {
    if (!rec || state.lang === 'zh') return rec;
    const pack = state.i18nTravelDbCache[state.lang];
    const tr = pack && pack.records && rec.id ? pack.records[rec.id] : null;
    if (!tr) return rec;
    return { ...rec, ...tr };
  }

  function applyDocumentLang() {
    const htmlLang = t('html_lang') || 'zh-Hant-HK';
    document.documentElement.lang = htmlLang;
    document.documentElement.dataset.uiLang = state.lang;
    const vTag = document.getElementById('editorial-vertical-tag');
    if (vTag) vTag.textContent = t('vertical_tag');
  }

  async function setLanguage(langCode, opts) {
    const o = opts || {};
    if (!langCode || !I18N[langCode]) return;
    state.lang = langCode;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, langCode);
    } catch (_err) {}
    applyDocumentLang();
    if (typeof syncSplashLanguageCopy === 'function' && state.splashOpen) {
      syncSplashLanguageCopy();
    }
    // Load full-page localized content packs on-demand before final render
    if (langCode !== 'zh') {
      await Promise.all([
        ensureDayTranslation(state.currentDayNum, langCode),
        ensureTravelDbTranslation(langCode)
      ]);
      // Guard against rapid language toggles completing out of order
      if (state.lang !== langCode) return;
    }
    renderAll();
    if (!o.silent) {
      showToast(t('lang_toast'));
    }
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

  let lightboxBound = false;
  function renderLightboxSlide() {
    const img = document.getElementById('lightbox-img');
    const cap = document.getElementById('lightbox-caption');
    const counter = document.getElementById('lightbox-counter');
    const prevBtn = document.getElementById('btn-lightbox-prev');
    const nextBtn = document.getElementById('btn-lightbox-next');
    const list = Array.isArray(state.lightboxList) ? state.lightboxList : [];
    const idx = Math.max(0, Math.min(state.lightboxIdx || 0, Math.max(0, list.length - 1)));
    const item = list[idx];
    if (!img || !item) return;
    img.src = item.src;
    img.alt = item.caption || 'DanDan Photo Preview';
    if (cap) cap.textContent = item.caption || '';
    if (counter) {
      counter.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`;
    }
    const multi = list.length > 1;
    if (prevBtn) prevBtn.style.display = multi ? 'inline-flex' : 'none';
    if (nextBtn) nextBtn.style.display = multi ? 'inline-flex' : 'none';
  }

  function stepLightbox(delta) {
    const list = Array.isArray(state.lightboxList) ? state.lightboxList : [];
    if (list.length <= 1) return;
    state.lightboxIdx = ((state.lightboxIdx || 0) + delta + list.length) % list.length;
    renderLightboxSlide();
  }

  function openLightbox(src, caption) {
    const box = document.getElementById('photo-lightbox');
    const img = document.getElementById('lightbox-img');
    if (!box || !img) return;

    // Collect unique photos from current day DOM for seamless gallery browsing
    const seen = new Set();
    const list = [];
    document.querySelectorAll('#diary-root [data-lightbox-src]').forEach((el) => {
      const s = el.dataset.lightboxSrc;
      if (s && !seen.has(s)) {
        seen.add(s);
        list.push({ src: s, caption: el.dataset.lightboxCap || '' });
      }
    });
    let idx = list.findIndex((x) => x.src === src);
    if (idx < 0) {
      list.unshift({ src, caption: caption || '' });
      idx = 0;
    }
    state.lightboxList = list;
    state.lightboxIdx = idx;
    renderLightboxSlide();
    box.classList.add('is-open');

    if (!lightboxBound) {
      lightboxBound = true;
      const prevBtn = document.getElementById('btn-lightbox-prev');
      const nextBtn = document.getElementById('btn-lightbox-next');
      if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); stepLightbox(-1); });
      if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); stepLightbox(1); });
      document.addEventListener('keydown', (e) => {
        if (!box.classList.contains('is-open')) return;
        if (e.key === 'ArrowLeft') stepLightbox(-1);
        else if (e.key === 'ArrowRight') stepLightbox(1);
      });
      let startX = 0;
      box.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0]) startX = e.touches[0].clientX;
      }, { passive: true });
      box.addEventListener('touchend', (e) => {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 42) stepLightbox(dx > 0 ? -1 : 1);
      }, { passive: true });
    }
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
      if (state.lang !== 'zh') {
        await ensureDayTranslation(entry.day, state.lang);
      }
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
      <span class="lang-label">${esc(t('lang_switch_label'))}</span>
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
        setLanguage(btn.dataset.lang);
      });
    });
  }

  function getCoverMediaConfig() {
    return state.daysIndex?.cover_media || {
      video_src: './assets/media/xinjiang-cover-v2.mp4',
      poster_src: './assets/grok-days/day08/xj8-01-sayram-blueice-selfie.jpg',
      title: '《蛋蛋ちゃん の 手帳・新疆篇》',
      grok_book1_url: 'https://sunny-ember-r4ad4r.pages.grok.bot/',
      grok_book2_url: 'https://2-day-5-6lc5.pages.grok.bot/',
      total_photos: 54
    };
  }

  function splashMuteSvg(muted) {
    if (muted) {
      return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/></svg> ${esc(t('splash_unmute'))}`;
    }
    return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg> ${esc(t('splash_mute'))}`;
  }

  function syncSplashLanguageCopy() {
    const stage = document.getElementById('cover-splash-stage');
    if (!stage || !state.splashOpen) return;
    const muteBtn = document.getElementById('btn-splash-mute');
    if (muteBtn) muteBtn.innerHTML = splashMuteSvg(state.splashMuted);
    const skipBtn = document.getElementById('btn-splash-skip');
    if (skipBtn) skipBtn.textContent = t('splash_skip');
    const langLabel = document.getElementById('splash-lang-dock-label');
    if (langLabel) langLabel.textContent = t('splash_lang_label');
    const fbBtn = document.getElementById('btn-splash-play-fallback');
    const vid = document.getElementById('cover-splash-video');
    if (fbBtn) {
      fbBtn.textContent = vid && vid.error ? t('splash_enter_fallback') : t('splash_play_fallback');
    }
    const mobTitle = document.getElementById('splash-mobile-title');
    if (mobTitle) {
      mobTitle.innerHTML = `${esc(t('splash_title_main'))} <span class="splash-title-sub">${esc(t('splash_title_sub'))}</span>`;
    }
    const deskTitle = document.getElementById('splash-desktop-title');
    if (deskTitle) {
      deskTitle.innerHTML = `${esc(t('splash_title_main'))}<br/><span>${esc(t('splash_title_sub'))}</span>`;
    }
    const deskLead = document.getElementById('splash-desktop-lead');
    if (deskLead) deskLead.textContent = t('splash_ed_lead');
    const mobBubbleQuote = document.getElementById('splash-bubble-quote-mobile');
    if (mobBubbleQuote) mobBubbleQuote.textContent = t('splash_bubble_cta');
    const mobBubbleHint = document.getElementById('splash-bubble-hint-mobile');
    if (mobBubbleHint) mobBubbleHint.textContent = t('splash_bubble_hint');
    const deskBubbleQuote = document.getElementById('splash-bubble-quote-desktop');
    if (deskBubbleQuote) deskBubbleQuote.textContent = t('splash_bubble_cta');
    const deskBubbleHint = document.getElementById('splash-bubble-hint-desktop');
    if (deskBubbleHint) deskBubbleHint.textContent = t('splash_bubble_hint');
    const deskTimer = document.getElementById('splash-desktop-timer');
    if (deskTimer) {
      if (vid && vid.duration && isFinite(vid.duration)) {
        const rem = Math.max(0, Math.ceil(vid.duration - vid.currentTime));
        deskTimer.textContent = tf('splash_timer_rem', { rem });
      } else {
        deskTimer.textContent = t('splash_timer_init');
      }
    }
    stage.querySelectorAll('[data-splash-lang]').forEach((btn) => {
      const active = btn.dataset.splashLang === state.lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function dismissCoverSplash(reason) {
    const stage = document.getElementById('cover-splash-stage');
    if (!stage || !state.splashOpen) return;
    state.splashOpen = false;
    state.splashDismissedReason = reason || 'skip';
    const vid = document.getElementById('cover-splash-video');
    if (vid) {
      try { vid.pause(); } catch (_e) {}
    }
    stage.classList.add('is-leaving');
    document.body.classList.remove('is-splash-locked');
    setTimeout(() => {
      stage.classList.remove('is-open', 'is-leaving');
      stage.innerHTML = '';
    }, 640);
  }

  function openCoverSplash(opts) {
    const stage = document.getElementById('cover-splash-stage');
    if (!stage || !state.daysIndex) return;
    const o = opts || {};
    const media = getCoverMediaConfig();
    const timeline = getTimelineDays();
    const maxDay = timeline.reduce((mx, d) => Math.max(mx, Number(d.day || 0)), 1);
    const totalPhotos =
      typeof media.total_photos === 'number'
        ? media.total_photos
        : timeline.reduce((sum, d) => sum + Number(d.photo_count || 0), 0);
    const dbStats = state.travelDb?.stats || {};

    state.splashOpen = true;
    state.splashMuted = o.unmuted ? false : true;
    document.body.classList.add('is-splash-locked');
    stage.classList.remove('is-leaving');
    stage.classList.add('is-open');

    const splashLangOptions = [
      { code: 'zh', label: '繁體中文' },
      { code: 'jp', label: '日本語' },
      { code: 'th', label: 'ภาษาไทย' }
    ];

    const chibiMiniSvg =
      window.DanDanChibi && state.engine && state.engine.data
        ? window.DanDanChibi.renderMiniAvatar(
            state.engine.data.immutable_dna,
            state.engine.getCurrentRevision(),
            'happy'
          )
        : '<span aria-hidden="true">✈️</span>';

    stage.innerHTML = `
      <div class="splash-ambient-bg" style="background-image:url('${esc(media.poster_src)}');" aria-hidden="true"></div>
      <div class="splash-ambient-scrim" aria-hidden="true"></div>

      <div class="splash-topbar">
        <div class="splash-issue-pill">${esc(t('splash_issue'))}</div>
        <div class="splash-top-controls">
          <button type="button" class="splash-glass-btn splash-glass-btn--mute" id="btn-splash-mute" aria-label="Toggle cover music">
            ${splashMuteSvg(state.splashMuted)}
          </button>
          <button type="button" class="splash-glass-btn splash-glass-btn--skip" id="btn-splash-skip">
            ${esc(t('splash_skip'))}
          </button>
        </div>
      </div>

      <div class="splash-cinema-layout">
        <div class="splash-video-shell" id="splash-video-shell">
          <video id="cover-splash-video"
                 class="splash-video-el"
                 src="${esc(media.video_src)}"
                 poster="${esc(media.poster_src)}"
                 autoplay
                 ${state.splashMuted ? 'muted' : ''}
                 playsinline
                 preload="auto"></video>
          <div class="splash-video-vignette" aria-hidden="true"></div>

          <button type="button" class="splash-play-fallback" id="btn-splash-play-fallback" aria-label="Play cover video">
            ${esc(t('splash_play_fallback'))}
          </button>

          <!-- Centered Interactive Stack: DanDan Speech-Bubble CTA + Direct Language Picker -->
          <div class="splash-center-stack" id="splash-center-stack">
            <button type="button"
                    class="splash-bubble-cta splash-bubble-cta--mobile"
                    id="btn-splash-bubble-mobile">
              <span class="splash-bubble-avatar" aria-hidden="true">${chibiMiniSvg}</span>
              <span class="splash-bubble-body">
                <span class="splash-bubble-quote" id="splash-bubble-quote-mobile">${esc(t('splash_bubble_cta'))}</span>
                <span class="splash-bubble-hint" id="splash-bubble-hint-mobile">${esc(t('splash_bubble_hint'))}</span>
              </span>
            </button>

            <div class="splash-lang-center-dock" id="splash-lang-center-dock" role="group" aria-label="Select display language">
              <span class="splash-lang-dock-label" id="splash-lang-dock-label">${esc(t('splash_lang_label'))}</span>
              <div class="splash-lang-dock-btns">
                ${splashLangOptions
                  .map(
                    (item) => `
                    <button type="button"
                            class="splash-lang-pill ${state.lang === item.code ? 'is-active' : ''}"
                            data-splash-lang="${item.code}"
                            aria-pressed="${state.lang === item.code}">
                      ${esc(item.label)}
                    </button>`
                  )
                  .join('')}
              </div>
            </div>
          </div>

          <div class="splash-mobile-overlay">
            <div class="splash-kicker">XINJIANG 2027 · DAY 1–${maxDay} · ${totalPhotos} STILLS</div>
            <h1 class="splash-title" id="splash-mobile-title">${esc(t('splash_title_main'))} <span class="splash-title-sub">${esc(t('splash_title_sub'))}</span></h1>
            <div class="splash-mobile-progress-row">
              <div class="splash-inline-track" aria-hidden="true">
                <div class="splash-progress-fill" id="splash-progress-fill-mobile"></div>
              </div>
              <span class="splash-timer-mono" id="splash-timer-mono">00:15</span>
            </div>
          </div>
        </div>

        <aside class="splash-desktop-editorial" aria-label="Cover editorial intro">
          <div class="splash-ed-eyebrow">ISSUE 01 · NORTHERN XINJIANG &amp; ILI</div>
          <h1 class="splash-ed-title" id="splash-desktop-title">${esc(t('splash_title_main'))}<br/><span>${esc(t('splash_title_sub'))}</span></h1>
          <div class="splash-ed-hairline" aria-hidden="true"></div>
          <p class="splash-ed-lead" id="splash-desktop-lead">
            ${esc(t('splash_ed_lead'))}
          </p>
          <div class="splash-ed-meta-mono">
            0${maxDay} DAYS &nbsp;·&nbsp; ${totalPhotos} STILLS &nbsp;·&nbsp; ${dbStats.cities || 9} CITIES &nbsp;·&nbsp; ${dbStats.pitfalls || 47} TIPS
          </div>
          <div class="splash-ed-progress-wrap">
            <div class="splash-ed-hint">
              <span class="splash-live-dot" aria-hidden="true"></span>
              <span id="splash-desktop-timer">${esc(t('splash_timer_init'))}</span>
            </div>
            <div class="splash-inline-track" aria-hidden="true">
              <div class="splash-progress-fill" id="splash-progress-fill-desktop"></div>
            </div>
          </div>
          <button type="button"
                  class="splash-bubble-cta splash-bubble-cta--desktop"
                  id="btn-splash-desktop-enter">
            <span class="splash-bubble-avatar" aria-hidden="true">${chibiMiniSvg}</span>
            <span class="splash-bubble-body">
              <span class="splash-bubble-quote" id="splash-bubble-quote-desktop">${esc(t('splash_bubble_cta'))}</span>
              <span class="splash-bubble-hint" id="splash-bubble-hint-desktop">${esc(t('splash_bubble_hint'))}</span>
            </span>
          </button>
        </aside>
      </div>
    `;

    const videoEl = document.getElementById('cover-splash-video');
    const muteBtn = document.getElementById('btn-splash-mute');
    const skipBtn = document.getElementById('btn-splash-skip');
    const mobileBubbleBtn = document.getElementById('btn-splash-bubble-mobile');
    const desktopEnterBtn = document.getElementById('btn-splash-desktop-enter');
    const fallbackBtn = document.getElementById('btn-splash-play-fallback');
    const fillMob = document.getElementById('splash-progress-fill-mobile');
    const fillDesk = document.getElementById('splash-progress-fill-desktop');
    const timerMono = document.getElementById('splash-timer-mono');
    const desktopTimer = document.getElementById('splash-desktop-timer');

    stage.querySelectorAll('[data-splash-lang]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        setLanguage(btn.dataset.splashLang, { silent: true });
      });
    });

    const updateProgress = () => {
      if (!videoEl || !videoEl.duration || !isFinite(videoEl.duration)) return;
      const pct = Math.min(100, Math.max(0, (videoEl.currentTime / videoEl.duration) * 100));
      if (fillMob) fillMob.style.width = `${pct.toFixed(1)}%`;
      if (fillDesk) fillDesk.style.width = `${pct.toFixed(1)}%`;
      const rem = Math.max(0, Math.round(videoEl.duration - videoEl.currentTime));
      if (timerMono) timerMono.textContent = `00:${String(rem).padStart(2, '0')}`;
      if (desktopTimer) desktopTimer.textContent = tf('splash_timer_rem', { rem });
      if (videoEl.duration > 1 && videoEl.currentTime >= videoEl.duration - 0.08) {
        dismissCoverSplash('ended');
      }
    };

    if (videoEl) {
      videoEl.muted = state.splashMuted;
      videoEl.currentTime = 0;
      videoEl.addEventListener('timeupdate', updateProgress);
      videoEl.addEventListener('loadedmetadata', updateProgress);
      videoEl.addEventListener('ended', () => {
        if (fillMob) fillMob.style.width = '100%';
        if (fillDesk) fillDesk.style.width = '100%';
        dismissCoverSplash('ended');
      });
      videoEl.addEventListener('error', () => {
        if (fallbackBtn) {
          fallbackBtn.textContent = t('splash_enter_fallback');
          fallbackBtn.classList.add('is-visible');
        }
      });

      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (fallbackBtn) fallbackBtn.classList.add('is-visible');
        });
      }
    }

    if (fallbackBtn && videoEl) {
      fallbackBtn.addEventListener('click', () => {
        if (videoEl.error) {
          dismissCoverSplash('error');
          return;
        }
        videoEl.play().then(() => {
          fallbackBtn.classList.remove('is-visible');
        }).catch(() => dismissCoverSplash('blocked'));
      });
    }

    if (muteBtn && videoEl) {
      muteBtn.addEventListener('click', () => {
        state.splashMuted = !state.splashMuted;
        videoEl.muted = state.splashMuted;
        if (!state.splashMuted && videoEl.paused) {
          videoEl.play().catch(() => {});
        }
        muteBtn.innerHTML = splashMuteSvg(state.splashMuted);
      });
    }

    if (skipBtn) skipBtn.addEventListener('click', () => dismissCoverSplash('skip'));
    if (mobileBubbleBtn) mobileBubbleBtn.addEventListener('click', () => dismissCoverSplash('bubble_cta'));
    if (desktopEnterBtn) desktopEnterBtn.addEventListener('click', () => dismissCoverSplash('bubble_cta'));
  }

  function renderCoverHero() {
    const root = document.getElementById('cover-hero-root');
    if (!root || !state.daysIndex) return;

    const media = getCoverMediaConfig();
    const timeline = getTimelineDays();
    const maxDay = timeline.reduce((mx, d) => Math.max(mx, Number(d.day || 0)), 1);
    const totalPhotos =
      typeof media.total_photos === 'number'
        ? media.total_photos
        : timeline.reduce((sum, d) => sum + Number(d.photo_count || 0), 0);
    const dbStats = state.travelDb?.stats || {};

    root.innerHTML = `
      <div class="editorial-masthead-card">
        <div class="masthead-top-row">
          <div class="masthead-brand-col">
            <div class="masthead-eyebrow">XINJIANG WINTER TECHO · 2027</div>
            <h2 class="masthead-title">${esc(t('masthead_title'))}</h2>
            <div class="masthead-sub">
              <span class="masthead-sub-row">${esc(t('masthead_period'))}</span>
              <span class="masthead-sub-row">
                <span class="masthead-sub-meta">Day 1–${maxDay} · ${esc(tf('masthead_photos', { n: totalPhotos }))}</span>
                <button type="button" class="masthead-inline-link" id="btn-cover-open-pitfalls">${esc(tf('masthead_pitfalls_btn', { n: dbStats.pitfalls || 47 }))}</button>
                <a class="masthead-inline-link masthead-inline-link--pres" id="btn-cover-open-presentation" href="./presentation.html?lang=${esc(state.lang)}">${esc(t('masthead_presentation'))}</a>
              </span>
            </div>
          </div>
          <button type="button" class="masthead-reel-thumb" id="btn-replay-cover-splash" title="${esc(t('masthead_replay'))}">
            <img src="${esc(media.poster_src)}" alt="Xinjiang cover film thumbnail" />
            <span class="masthead-reel-scrim" aria-hidden="true"></span>
            <span class="masthead-reel-play">${esc(t('masthead_replay'))}</span>
          </button>
        </div>
      </div>
    `;

    const replayBtn = document.getElementById('btn-replay-cover-splash');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => openCoverSplash({ unmuted: false }));
    }

    const pitBtn = document.getElementById('btn-cover-open-pitfalls');
    if (pitBtn) {
      pitBtn.addEventListener('click', () => {
        state.viewMode = 'travel-db';
        state.dbDay = 'all';
        state.dbCity = 'all';
        state.dbCategory = 'all';
        state.dbPitfallOnly = true;
        state.dbPitfallHighOnly = false;
        state.dbSavedOnly = false;
        renderViewModeBar();
        renderTravelDatabase();
        document.getElementById('travel-db-root')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  function renderMultiDayNavigator() {
    const root = document.getElementById('day-nav-root');
    if (!root || !state.daysIndex || !state.routePlan) return;

    const timelineDays = getTimelineDays();
    const publishedCount = timelineDays.filter((d) => d.status === 'published' && !d.is_pilot).length;
    const stampsCount = Object.keys(state.engine.collectedStamps || {}).length;

    root.innerHTML = `
      <div class="day-nav-strip">
        <div class="day-tabs-row" id="day-tabs-row" role="tablist" aria-label="Select Xinjiang trip day">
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
              const dateShort = d.date ? `${Number(d.date.slice(5, 7))}/${Number(d.date.slice(8, 10))}` : '';
              return `
              <button type="button"
                      class="${cls}"
                      role="tab"
                      aria-selected="${d.day === state.currentDayNum}"
                      data-switch-day="${d.day}">
                <span class="day-tab-main">D${d.day}${dateShort ? ` · ${esc(dateShort)}` : ''}</span>
                <span class="day-tab-sub">${esc(dayShortLabel(d.day, d.short_label))}</span>
              </button>`;
            })
            .join('')}
        </div>

        <div class="day-nav-meta-row">
          <button type="button" class="btn btn--sm" id="btn-toggle-roadmap">
            🗺️ ${esc(state.roadmapOpen ? t('roadmap_close') : t('roadmap_open'))} (${publishedCount}/12)
          </button>
          <span class="status-badge status-badge--mustard" id="passport-stamp-count">${esc(tf('passport_stamps', { n: stampsCount }))}</span>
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
                  ? t('status_reading')
                  : isPub
                  ? t('status_published')
                  : isPilot
                  ? t('status_pilot')
                  : t('status_upcoming');
                const ld = roadmapEntryLocalized(d);
                return `
                  <div class="roadmap-item ${isPub || isPilot ? 'is-published' : ''} ${isCur ? 'is-current' : ''}" ${canJump ? `data-jump-day="${d.day}" style="cursor:pointer;"` : ''}>
                    <div class="roadmap-item-head">
                      <span>Day ${d.day} · ${esc(d.date.slice(5))} (${esc(ld.weekday)})</span>
                      <span class="status-badge ${badgeClass}">${esc(statusText)}</span>
                    </div>
                    <div style="font-weight:700;color:var(--ink-charcoal);margin-bottom:2px;">${esc(ld.route)}</div>
                    <div style="color:var(--ink-muted);font-size:0.73rem;">${esc(t('stay_prefix'))}${esc(ld.stay)}</div>
                  </div>`;
              })
              .join('')}
          </div>`
            : ''
        }
      </div>
    `;

    // Auto-scroll active tab smoothly into view inside horizontal strip
    const activeTab = root.querySelector('.day-tab-btn.is-active');
    if (activeTab && typeof activeTab.scrollIntoView === 'function') {
      try {
        activeTab.scrollIntoView({ behavior: 'instant', inline: 'center', block: 'nearest' });
      } catch (_e) {}
    }

    root.querySelectorAll('[data-switch-day], [data-jump-day]').forEach((el) => {
      el.addEventListener('click', async () => {
        const targetDay = Number(el.dataset.switchDay || el.dataset.jumpDay);
        if (targetDay === state.currentDayNum) return;
        await loadDayData(targetDay);
        state.engine.updateBrowserUrl({ day: targetDay, includeRev: false });
        renderAll();
        showToast(tf('toast_switched_day', { d: targetDay }));
      });
    });

    document.getElementById('btn-toggle-roadmap').addEventListener('click', () => {
      state.roadmapOpen = !state.roadmapOpen;
      renderMultiDayNavigator();
    });
  }

  function deriveSmartLink(rawUrl, explicitLabel) {
    const cleanUrl = String(rawUrl || '').trim();
    const labelStr = String(explicitLabel || '').trim();
    let u = null;
    try {
      u = new URL(cleanUrl);
    } catch (_e) {
      return { label: labelStr || t('link_fallback'), kind: 'default' };
    }
    const host = (u.hostname || '').replace(/^www\./i, '').toLowerCase();
    const isGenericLabel =
      !labelStr ||
      /^https?:\/\//i.test(labelStr) ||
      /^(?:google\s*maps?|maps?|地圖|連結|link|來源|原文)$/i.test(labelStr);

    // 1. Google Maps -> decode ?query= / ?q= into clean place name with localized prefix
    if (host.includes('google.com') && (u.pathname.includes('/maps') || host.startsWith('maps.'))) {
      if (!isGenericLabel) {
        return { label: `${t('link_map_prefix')}${labelStr}`, kind: 'map' };
      }
      const rawQ = u.searchParams.get('query') || u.searchParams.get('q') || '';
      let decoded = rawQ;
      try {
        decoded = decodeURIComponent(rawQ.replace(/\+/g, ' '));
      } catch (_e) {}
      decoded = decoded.replace(/\s+/g, ' ').trim();
      if (decoded) {
        if (state.lang === 'th' && /[\u4E00-\u9FFF]/.test(decoded)) {
          return { label: t('link_google_maps'), kind: 'map' };
        }
        const parts = decoded.split(/\s+/);
        let shortName = decoded;
        if (shortName.length > 22 && parts.length >= 2) {
          shortName = parts.slice(0, 2).join(' ');
        }
        if (shortName.length > 24) {
          shortName = `${shortName.slice(0, 22)}…`;
        }
        return { label: `${t('link_map_prefix')}${shortName}`, kind: 'map' };
      }
      return { label: t('link_google_maps'), kind: 'map' };
    }

    if (host.includes('amap.com')) {
      return { label: isGenericLabel ? t('link_amap') : `${t('link_map_prefix')}${labelStr}`, kind: 'map' };
    }

    // 2. Magazine / Fashion references
    if (host.includes('nonno.hpplus.jp')) {
      return { label: isGenericLabel ? t('link_nonno') : labelStr, kind: 'mag' };
    }
    if (host.includes('nicola.jp')) {
      return { label: isGenericLabel ? t('link_nicola') : labelStr, kind: 'mag' };
    }
    if (host.includes('seventeen-web.jp')) {
      return { label: isGenericLabel ? t('link_seventeen') : labelStr, kind: 'mag' };
    }

    if (!isGenericLabel) {
      return { label: labelStr, kind: 'default' };
    }

    // 3. Domain-specific localized readable labels (zero raw URL exposure)
    const domTable = (I18N_PACK.DOMAIN_LABELS && I18N_PACK.DOMAIN_LABELS[state.lang]) || (I18N_PACK.DOMAIN_LABELS && I18N_PACK.DOMAIN_LABELS.zh) || {};
    const domKeys = Object.keys(domTable);
    for (let i = 0; i < domKeys.length; i += 1) {
      const dom = domKeys[i];
      if (host === dom || host.endsWith(`.${dom}`)) {
        return { label: domTable[dom], kind: 'default' };
      }
    }
    return { label: `${t('link_source_prefix')}${host}`, kind: 'default' };
  }

  function renderInlineMd(str) {
    let raw = String(str || '');
    const tokens = [];
    const pushLink = (url, explicitLabel) => {
      const { label, kind } = deriveSmartLink(url, explicitLabel);
      const cls = kind === 'map'
        ? 'techo-ext-link techo-ext-link--map'
        : kind === 'mag'
        ? 'techo-ext-link techo-ext-link--mag'
        : 'techo-ext-link';
      const idx = tokens.length;
      tokens.push(
        `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="${esc(label)}">🔗 ${esc(label)}</a>`
      );
      return `\u0000LINK${idx}\u0000`;
    };

    // 1. Parse Markdown links [label](https://...) allowing balanced parentheses inside URLs
    raw = raw.replace(/\[([^\]]+)\]\((https?:\/\/(?:[^\s()]+|\([^\s()]*\))+)\)/g, (_m, lbl, url) =>
      pushLink(url, lbl)
    );

    // 2. Collapse redundant "Maps：" / "**Maps**：" prefix directly before a Google Maps URL
    raw = raw.replace(/(?:\*\*)?Maps(?:\*\*)?\s*[：:]\s*(?=https?:\/\/)/gi, '');

    // 3. Parse all bare http(s) URLs regardless of surrounding CJK punctuation, balancing ASCII parens
    raw = raw.replace(/https?:\/\/(?:[^\s<>「」『』《》【】、，。；：）"']|\([^\s()]*\))+/g, (match) => {
      let url = match;
      let trailing = '';
      // Strip trailing ASCII punctuation that is not part of a balanced paren
      while (url.length > 0) {
        const last = url[url.length - 1];
        if (last === ')') {
          const opens = (url.match(/\(/g) || []).length;
          const closes = (url.match(/\)/g) || []).length;
          if (closes > opens) {
            url = url.slice(0, -1);
            trailing = last + trailing;
            continue;
          }
        } else if (/[.,;:!?]/.test(last)) {
          url = url.slice(0, -1);
          trailing = last + trailing;
          continue;
        }
        break;
      }
      return pushLink(url, '') + trailing;
    });

    // 4. Clean up orphaned "— 🔗" or redundant spaces around link tokens
    let s = esc(raw);
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    s = s.replace(/\u0000LINK(\d+)\u0000/g, (_m, i) => tokens[Number(i)] || '');
    return s;
  }

  function getDayDbSummary(dayNum) {
    const db = state.travelDb;
    if (!db) return null;
    const all = [
      ...(db.destinations || []),
      ...(db.restaurants || []),
      ...(db.hotels || []),
      ...(db.attractions || []),
      ...(db.packing_and_tips || [])
    ].filter((r) => Number(r.source_day || r.day) === Number(dayNum));
    if (!all.length) return null;
    const hotels = (db.hotels || []).filter((r) => Number(r.source_day || r.day) === Number(dayNum)).length;
    const food = (db.restaurants || []).filter((r) => Number(r.source_day || r.day) === Number(dayNum)).length;
    const pitfalls = all.filter((r) => r.is_pitfall).length;
    return { total: all.length, hotels, food, pitfalls };
  }

  function renderHeader() {
    const locDiary = getLocalizedDiary(state.diary);
    const m = locDiary.meta;
    const isTranslated = Boolean(locDiary.__translated);
    const engine = state.engine;
    const curRev = engine.getCurrentRevision();
    const dna = engine.data.immutable_dna;
    const isStamped = Boolean(engine.collectedStamps[`day_${state.currentDayNum}`]);
    const isPilot = Boolean(state.diary.is_pilot);

    const bookTab = document.getElementById('book-tab');
    if (bookTab) bookTab.textContent = m.book_badge;

    const prevBook = document.getElementById('prev-book-chip');
    if (prevBook) {
      const bookNo = state.currentDayNum <= 4 ? 1 : 2;
      prevBook.textContent = tf('book_chip', { n: bookNo });
    }

    const headerDate = document.getElementById('header-date-sync');
    if (headerDate) {
      const latestVerified = state.daysIndex?.verified_date || m.verified_date;
      headerDate.textContent = `${t('verified_date_prefix')} ${latestVerified}`;
    }

    const pilotBannerHtml = isPilot
      ? `<div class="pilot-demo-banner" id="pilot-demo-banner" role="note">${esc(
          state.diary.pilot_banner ||
            '🧪 臨時試閱示範｜待收到正式原稿後自動覆蓋。'
        )}</div>`
      : '';

    // Filter out technical tags from reader-facing chip row
    const readerTags = (m.tags || []).filter(
      (tag) => !/^(Grok Bot 原稿|Grok Page 收錄|原文一字不改歸檔)/.test(String(tag || '').trim())
    );

    // Build clean 1-line reader-friendly intro/weather strip (move Drive/source sync notes to bottom drawer)
    const cleanBullets = (m.intro_bullets || []).filter(
      (b) => !/(來源備註|Drive|Grok|手帳 Page|角色設定|dandan_01)/i.test(b)
    );
    const introSpeechText = m.intro_bubble || '';

    const introBubbleHtml = introSpeechText
      ? `
      <div class="intro-speech">
        <div class="mini-avatar-wrap">
          ${window.DanDanChibi.renderMiniAvatar(dna, curRev, state.engine.selectedExpressionId)}
        </div>
        <p>${esc(introSpeechText)}</p>
      </div>`
      : cleanBullets.length
      ? `
      <div class="techo-weather-strip">
        <div class="mini-avatar-wrap mini-avatar-wrap--sm">
          ${window.DanDanChibi.renderMiniAvatar(dna, curRev, state.engine.selectedExpressionId)}
        </div>
        <div class="techo-weather-lines">
          ${cleanBullets.slice(0, 3).map((b) => `<span>${renderInlineMd(b)}</span>`).join('')}
        </div>
      </div>`
      : '';

    // Two-way Diary -> Travel DB Quick-Lookup Pill (localized)
    const dayDb = getDayDbSummary(state.currentDayNum);
    const dayQuickBarHtml = dayDb
      ? `
      <div class="day-quick-lookup-bar">
        <span class="day-quick-lookup-text">
          📌 <strong>${esc(tf('quick_lookup', { d: state.currentDayNum, food: dayDb.food, hotels: dayDb.hotels }))}</strong> <strong style="color:var(--accent-terracotta);">${esc(tf('quick_pitfalls', { n: dayDb.pitfalls }))}</strong>
        </span>
        <div class="day-quick-lookup-actions">
          <button type="button" class="btn btn--sm btn--primary" id="btn-header-open-day-db">${esc(tf('quick_open_list', { n: dayDb.total }))}</button>
          ${dayDb.pitfalls ? `<button type="button" class="btn btn--sm btn--danger" id="btn-header-open-day-pitfalls">${esc(t('quick_pitfalls_only'))}</button>` : ''}
        </div>
      </div>`
      : '';

    // Idiomatic Thai / Japanese Daily Story Companion Card (keeps original Cantonese diary intact underneath)
    const dayDigestMap = I18N_PACK.DAY_DIGESTS && I18N_PACK.DAY_DIGESTS[Number(state.currentDayNum)];
    const dayDigest = state.lang !== 'zh' && dayDigestMap ? dayDigestMap[state.lang] : null;
    const digestLabels =
      state.lang === 'th'
        ? {
            kicker: `✦ สรุปไฮไลต์ภาษาไทย · Day ${state.currentDayNum}`,
            hl: 'ไฮไลต์วันนี้',
            food: 'ของอร่อยห้ามพลาด',
            tip: 'ทิปส์หน้าหนาว'
          }
        : {
            kicker: `✦ 日本語ダイジェスト · Day ${state.currentDayNum}`,
            hl: '今日の見どころ',
            food: '今日のごはん',
            tip: '冬旅のひとこと'
          };
    const dayLangDigestHtml = dayDigest
      ? `
      <section class="day-lang-digest" aria-label="${esc(digestLabels.kicker)}">
        <div class="day-lang-digest-head">
          <span class="day-lang-digest-badge">${esc(digestLabels.kicker)}</span>
        </div>
        <p class="day-lang-digest-body">${esc(dayDigest.summary)}</p>
        <div class="day-lang-digest-grid">
          <div class="day-lang-digest-item"><strong>${esc(digestLabels.hl)}</strong>${esc(dayDigest.highlights)}</div>
          <div class="day-lang-digest-item"><strong>${esc(digestLabels.food)}</strong>${esc(dayDigest.food)}</div>
          <div class="day-lang-digest-item"><strong>${esc(digestLabels.tip)}</strong>${esc(dayDigest.tip)}</div>
        </div>
      </section>`
      : '';

    // Clean short headline (strip repetitive `蛋蛋ちゃん の 手帳・新疆篇 Day X｜` prefix without breaking balanced parens)
    let cleanHeadline = String(m.headline || '')
      .replace(/^蛋蛋ちゃん\s*の?\s*(?:手帳[・｜|])?新疆(?:自由行|手帳|篇)\s*[·・｜|]?\s*Day\s*\d+\s*[｜|（(]?\s*/i, '')
      .replace(/^2027-02-\d{2}\s*(?:星期[一二三四五六日]|（[一二三四五六日]）)\s*[｜|]?\s*/i, '')
      .trim();
    if (cleanHeadline.endsWith('）') && (cleanHeadline.match(/（/g) || []).length < (cleanHeadline.match(/）/g) || []).length) {
      cleanHeadline = cleanHeadline.slice(0, -1).trim();
    }
    if (!cleanHeadline) cleanHeadline = m.headline;

    // Deduplicate route_summary when it repeats cleanHeadline verbatim; use crisp routePlan route instead
    const planEntry = (state.routePlan?.days || []).find((x) => Number(x.day) === Number(state.currentDayNum));
    const rawRoute = String(m.route_summary || '').trim();
    const normHead = cleanHeadline.replace(/\s+/g, '');
    const normRoute = rawRoute.replace(/\s+/g, '');
    const isDupRoute = !rawRoute || normRoute === normHead || normHead.includes(normRoute) || normRoute.includes(normHead);
    const displayRoute = isDupRoute
      ? (planEntry?.route ? `${planEntry.route}${planEntry.stay ? ` · ${t('stay_prefix')}${planEntry.stay}` : ''}` : '')
      : rawRoute;

    const displayHeroTitle = dayDigest ? dayDigest.badge : cleanHeadline;
    const displayHeroRoute = dayDigest ? dayDigest.route : displayRoute;
    const stampPlaceLocalized = dayShortLabel(state.currentDayNum, m.stamp_place);
    const stampDateLocalized = (() => {
      const raw = String(m.stamp_month_day || '').trim();
      const dm = raw.match(/(\d{1,2})\s*月\s*\/?\s*(\d{1,2})/);
      if (!dm) return raw;
      const mon = Number(dm[1]);
      const dd = Number(dm[2]);
      if (state.lang === 'th') {
        const thMonths = ['', 'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
        return `${dd} ${thMonths[mon] || `${mon}`}`;
      }
      if (state.lang === 'jp') return `${mon}/${dd}`;
      return raw;
    })();
    const wakeSleepLocalized = (() => {
      const ws = String(m.wake_sleep || '');
      if (state.lang === 'th') {
        return ws
          .replace(/起身/g, 'ตื่น')
          .replace(/瞓覺/g, 'เข้านอน')
          .replace(/約\s*/g, 'ราว ')
          .replace(/凌晨/g, 'เช้ามืด')
          .replace(/先入住/g, 'เช็กอินก่อน');
      }
      if (state.lang === 'jp') {
        return ws
          .replace(/起身/g, '起床')
          .replace(/瞓覺/g, '就寝')
          .replace(/凌晨/g, '深夜')
          .replace(/先入住/g, 'チェックイン');
      }
      return ws;
    })();

    document.getElementById('header-root').innerHTML = `
      ${pilotBannerHtml}
      <div class="techo-header">
        <div class="header-main">
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
            <div class="series-pill" style="margin-bottom:0;">${esc(tf('series_pill', { d: state.currentDayNum }))}</div>
          </div>
          <h1 class="hero-title">${esc(displayHeroTitle)}</h1>
          ${displayHeroRoute ? `<div class="hero-meta-line">📍 ${esc(displayHeroRoute)}</div>` : ''}
          <div class="hero-meta-line">🕒 ${esc(wakeSleepLocalized)}${(state.lang === 'zh' || isTranslated) && m.weather ? ` · ${esc(m.weather)}` : ''}</div>
        </div>
        <button type="button" class="stamp-seal ${isStamped ? 'is-stamped' : ''}" id="btn-day-stamp" title="${esc(t('stamp_tap'))}">
          <span class="stamp-date">${esc(stampDateLocalized)}</span>
          <span class="stamp-place">${esc(stampPlaceLocalized)}</span>
          <span class="stamp-hint">${esc(isStamped ? t('stamp_done') : t('stamp_tap'))}</span>
        </button>
      </div>

      ${
        (state.lang === 'zh' || isTranslated) && readerTags.length
          ? `<div class="tag-row">
              ${readerTags
                .map((tag, idx) => {
                  const tones = ['pine', 'mustard', 'mist', 'terracotta'];
                  return `<span class="tag-chip tag-chip--${tones[idx % tones.length]}">${esc(tag)}</span>`;
                })
                .join('')}
            </div>`
          : ''
      }

      ${dayLangDigestHtml}
      ${state.lang === 'zh' || isTranslated ? introBubbleHtml : ''}
      ${dayQuickBarHtml}
    `;

    document.getElementById('btn-day-stamp').addEventListener('click', () => {
      const added = engine.toggleStamp(state.currentDayNum, `${m.stamp_month_day} ${stampPlaceLocalized}`);
      renderHeader();
      renderMultiDayNavigator();
      showToast(
        added
          ? tf('toast_stamp_add', { d: state.currentDayNum, p: stampPlaceLocalized })
          : tf('toast_stamp_remove', { d: state.currentDayNum })
      );
    });

    const openDayDbBtn = document.getElementById('btn-header-open-day-db');
    if (openDayDbBtn) {
      openDayDbBtn.addEventListener('click', () => {
        state.viewMode = 'travel-db';
        state.dbDay = state.currentDayNum;
        state.dbCity = 'all';
        state.dbCategory = 'all';
        state.dbPitfallOnly = false;
        state.dbPitfallHighOnly = false;
        state.dbSavedOnly = false;
        state.dbQuery = '';
        renderViewModeBar();
        renderTravelDatabase();
        document.getElementById('travel-db-root')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    const openDayPitBtn = document.getElementById('btn-header-open-day-pitfalls');
    if (openDayPitBtn) {
      openDayPitBtn.addEventListener('click', () => {
        state.viewMode = 'travel-db';
        state.dbDay = state.currentDayNum;
        state.dbCity = 'all';
        state.dbCategory = 'all';
        state.dbPitfallOnly = true;
        state.dbPitfallHighOnly = false;
        state.dbSavedOnly = false;
        state.dbQuery = '';
        renderViewModeBar();
        renderTravelDatabase();
        document.getElementById('travel-db-root')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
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

  function parsePhotoMinutes(caption) {
    const m = String(caption || '').match(/(\d{1,2}):(\d{2})/);
    if (!m) return 9999;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }

  function parseSlotStartMinutes(line) {
    const s = String(line || '').trim();
    if (/前一晚|日照|日出|日落|氣候參考/.test(s)) return -1;
    const m = s.match(/^(?:###\s+|-\s+\*\*|\*\*)(?:約\s*)?(\d{1,2}):(\d{2})/);
    if (!m) return -1;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }

  function splitPhotoCaption(caption) {
    const raw = String(caption || '').trim();
    const tm = raw.match(/^(\d{1,2}:\d{2})\s*(.+)$/);
    const time = tm ? tm[1] : '';
    const rest = tm ? tm[2].trim() : raw;
    const parts = rest.split(/[｜|]/);
    const title = (parts[0] || rest).trim();
    const desc = parts.slice(1).join('・').trim();
    return { time, title, desc };
  }

  function cleanProseForReader(text) {
    let s = String(text || '');
    // 1. Clean Day 9 style full photo-disclaimer clauses before stripping filenames (prevents dangling "附圖 為...")
    s = s.replace(/[；;，,]?\s*(?:附圖|相片)\s*`?xj\d+-\d+-[a-z0-9\-]+\.(?:jpg|jpeg|png|webp)`?\s*為[^。；\n]+?(?:示意|實拍|合成)[^。；\n]*/gi, '');
    // 2. Surgically strip filename & photo note segments INSIDE parentheses WITHOUT deleting prices/food notes
    s = s.replace(/[；;，,、]?\s*`?xj\d+-\d+-[a-z0-9\-]+\.(?:jpg|jpeg|png|webp)`?(?:[，,、；;]?\s*(?:實景\s*Polaroid|實景相|註[：:][^）)]*))?/gi, '');
    // 3. Remove pure technical/AI/no-photo/illustration parentheticals
    s = s.replace(/[（(]\s*(?:註[：:]\s*)?(?:AI\s*(?:合成|生成)|底相為|底相[：:]|相\s*\d{2}|冇相[：:]|瞓覺用手繪|無需加蛋蛋)[^）)]*[）)]/gi, '');
    s = s.replace(/[（(]\s*(?:註[：:]?\s*)?[；;，,、。\s]*[）)]/g, '');
    s = s.replace(/真實(?:底相|相片)[＋+]AI\s*合成蛋蛋(?:隻手)?[｜|。]?/gi, '');
    // Clean up any double punctuation left behind
    s = s.replace(/（[；;，,\s]+/g, '（').replace(/[；;，,\s]+）/g, '）');
    return s.replace(/\s{2,}/g, ' ').trim();
  }

  function isTechnicalPhotoMetaBullet(text) {
    const plain = String(text || '').replace(/^\*\*|\*\*$/g, '').trim();
    if (/^(?:相片|附圖|底相|相\s*\d{2})/i.test(plain) && /(?:xj\d+-|AI\s*(?:合成|生成)|真實(?:底相|相片)|底相[：:「]|Wikimedia|CC\s*BY|CC0|同款菜式)/i.test(plain)) {
      return true;
    }
    if (/Wikimedia\s*Commons.*(?:底相|示意相)/i.test(plain)) {
      return true;
    }
    if (/Commons\s*嗰張.*(?:唔放相|實景相)/i.test(plain)) {
      return true;
    }
    if (/^(?:\*\*)?Page(?:\*\*)?\s*[：:]/i.test(plain) && /(?:cursor\.com|asset\s*\d+\/\d+)/i.test(plain)) {
      return true;
    }
    return false;
  }

  function renderPhotoCard(photo, opts) {
    if (!photo) return '';
    const o = opts || {};
    const tiltCls = o.tilt === 'left' ? 'photo-polaroid--tilt-l' : o.tilt === 'right' ? 'photo-polaroid--tilt-r' : '';
    const inlineCls = o.inline ? 'photo-polaroid--inline' : '';
    const { time, title, desc } = splitPhotoCaption(photo.caption);
    const fullCaption = desc ? `${time ? `${time} ` : ''}${title}｜${desc}` : photo.caption;

    return `
      <figure class="photo-polaroid ${inlineCls} ${tiltCls}" ${o.anchorId ? `id="${esc(o.anchorId)}"` : ''}>
        <span class="polaroid-tape" aria-hidden="true"></span>
        <div class="polaroid-img-wrap">
          <img src="${esc(photo.src)}"
               alt="${esc(fullCaption)}"
               loading="lazy"
               data-lightbox-src="${esc(photo.src)}"
               data-lightbox-cap="${esc(fullCaption)}"
               onload="if(this.naturalHeight > this.naturalWidth * 1.04){var c=this.closest('.photo-polaroid');if(c)c.classList.add('photo-polaroid--portrait');}" />
        </div>
        <figcaption class="polaroid-foot">
          <div class="photo-caption-head">
            ${time ? `<span class="photo-time-chip">${esc(time)}</span>` : ''}
            <span class="photo-caption-title">${esc(title)}</span>
          </div>
          ${desc ? `<p class="photo-caption-desc">${esc(desc)}</p>` : ''}
        </figcaption>
      </figure>
    `;
  }

  function buildPhotoWeaveContext(photos) {
    // Always maintain strict chronological ordering for both Contact Sheet and inline weaving
    const list = (Array.isArray(photos) ? photos : []).slice().sort((a, b) => {
      const ma = parsePhotoMinutes(a.caption);
      const mb = parsePhotoMinutes(b.caption);
      if (ma !== mb) return ma - mb;
      return String(a.filename || '').localeCompare(String(b.filename || ''));
    });
    const placed = new Set();

    function assignPhotosToSlots(lines) {
      // Discover all chronological itinerary slots in this timeline markdown
      const slots = [];
      for (let idx = 0; idx < lines.length; idx += 1) {
        const raw = lines[idx];
        const trimmed = raw.trim();
        const isH3 = /^###\s+/.test(trimmed);
        const isTopBullet = /^[-*]\s+/.test(trimmed) && !/^\s{2,}/.test(raw);
        if (!isH3 && !isTopBullet) continue;
        const mins = parseSlotStartMinutes(trimmed);
        if (mins < 0) continue;
        slots.push({ slotIndex: slots.length, startLine: idx, endLine: lines.length - 1, mins, text: '' });
      }
      if (!slots.length) return new Map();

      for (let s = 0; s < slots.length; s += 1) {
        const nextStart = s + 1 < slots.length ? slots[s + 1].startLine : lines.length;
        slots[s].endLine = nextStart - 1;
        slots[s].text = lines.slice(slots[s].startLine, nextStart).join('\n');
      }

      const bySlot = new Map();
      const pushToSlot = (slotIdx, ph) => {
        if (!bySlot.has(slotIdx)) bySlot.set(slotIdx, []);
        bySlot.get(slotIdx).push(ph);
      };

      list.forEach((ph, pIdx) => {
        if (placed.has(ph.src)) return;
        const fn = String(ph.filename || (ph.src || '').split('/').pop() || '').toLowerCase();
        const numMatch = fn.match(/^xj\d+-(\d+)-/i);
        const numStr = numMatch ? numMatch[1].padStart(2, '0') : String(pIdx + 1).padStart(2, '0');
        const pMins = parsePhotoMinutes(ph.caption);

        // 1. Prefer explicit filename or Day 1 "相 01" match inside a valid slot
        let chosen = -1;
        for (let s = 0; s < slots.length; s += 1) {
          const stxt = slots[s].text;
          if (fn && stxt.toLowerCase().includes(fn)) {
            chosen = s;
            break;
          }
          const xiangRe = new RegExp(`相\\s*(?:\\d{2}[、,，＆&]\\s*)*${numStr}\\b`);
          if (xiangRe.test(stxt)) {
            chosen = s;
            break;
          }
        }

        // 2. Chronological slot match: attach to the latest slot whose startMins <= photoMins
        if (chosen < 0) {
          for (let s = 0; s < slots.length; s += 1) {
            if (slots[s].mins <= pMins) {
              chosen = s;
            } else {
              break;
            }
          }
          if (chosen < 0) chosen = 0;
        }

        placed.add(ph.src);
        pushToSlot(chosen, ph);
      });

      // Return map keyed by slot's startLine (for bullets) or endLine (for ### sections)
      const mapByStartLine = new Map();
      slots.forEach((sl, sIdx) => {
        const arr = bySlot.get(sIdx);
        if (arr && arr.length) {
          arr.sort((a, b) => parsePhotoMinutes(a.caption) - parsePhotoMinutes(b.caption));
          mapByStartLine.set(sl.startLine, { endLine: sl.endLine, photos: arr });
        }
      });
      return mapByStartLine;
    }

    function renderInlineGroup(matched) {
      if (!matched || !matched.length) return '';
      const cards = matched
        .map((ph, i) =>
          renderPhotoCard(ph, {
            inline: true,
            tilt: i % 2 === 0 ? 'left' : 'right',
            anchorId: `photo-inline-${list.indexOf(ph) + 1}`
          })
        )
        .join('');
      return `<div class="md-inline-photo-group ${matched.length > 1 ? 'md-inline-photo-group--multi' : ''}">${cards}</div>`;
    }

    return {
      list,
      placed,
      assignPhotosToSlots,
      renderInlineGroup
    };
  }

  function classifyListItem(rawText) {
    const plain = String(rawText || '').replace(/^\*\*/, '').replace(/\*\*(?=[：:｜|\s]|$)/, '').trim();
    const reflectRe = /^(?:反省|今日感想|今日小結|蛋蛋小筆記|今日の反省|今日の感想|まとめ|ความรู้สึกวันนี้|สรุปวันนี้|บันทึกตั้นตั้น)[：:｜|\s]/i;
    if (reflectRe.test(plain)) return 'md-reflection-item';
    const calloutRe = /^(?:寫俾你|給\s*Chad|俾\s*Chad|溫馨提醒|避雷總結|重點提醒|冬旅メモ|注意点まとめ|大切な注意|ถึง\s*Chad|ข้อควรระวังสำคัญ|คำเตือนสำคัญ|ทิปส์สำคัญ)[：:｜|\s]/i;
    if (calloutRe.test(plain)) return 'md-callout-item';
    const memoRe = /^(?:叫咗|價錢|門票|時間|營業時間|開放時間|避開|地址|位置|交通|電話|點|獎項|食評|老實講|避雷提醒|小提醒|貼士|路線|車程|房型|暖氣|天氣|穿搭|重點|備註|注意|特色|預約|消費|人均|必點|推薦|入園|泊車|收費|店名|菜式|酒店|住宿|景點|相片|附圖|底相|料金|価格|入場料|時間|営業時間|住所|アクセス|電話|おすすめ|メニュー|正直レビュー|注意点|ポイント|ルート|移動|部屋|暖房|天気|コーデ|メモ|予約|予算|ホテル|宿泊|スポット|ราคา|ค่าเข้า|เวลา|เวลาเปิด|ที่อยู่|พิกัด|การเดินทาง|โทร|เมนูเด็ด|รีวิว|ข้อควรระวัง|ทิปส์|เส้นทาง|ห้องพัก|ฮีตเตอร์|อากาศ|การแต่งตัว|จุดเด่น|หมายเหตุ|การจอง|งบประมาณ|โรงแรม|ที่พัก|ร้านอาหาร)[：:｜|]/;
    if (memoRe.test(plain)) return 'md-memo-item';
    return '';
  }

  function formatH3Slot(rawHeading) {
    const clean = cleanProseForReader(String(rawHeading || '').trim());
    const timeMatch = clean.match(/^((?:約\s*)?\d{1,2}:\d{2}(?:\s*[–\-~～]\s*\d{1,2}:\d{2})?)\s+(.+)$/);
    if (timeMatch) {
      return `<span class="md-time-badge">${esc(timeMatch[1])}</span><span class="md-h3-text">${renderInlineMd(timeMatch[2])}</span>`;
    }
    return `<span class="md-h3-text">${renderInlineMd(clean)}</span>`;
  }

  function renderMarkdownBlock(mdText, photoCtx, opts) {
    const o = opts || {};
    const cleanMode = Boolean(o.cleanReader);
    const lines = String(mdText || '').split(/\r?\n/);
    const slotPhotoMap = photoCtx && o.isTimeline ? photoCtx.assignPhotosToSlots(lines) : new Map();
    const out = [];
    let i = 0;
    let pendingH3Photos = null;

    function isTableLine(line) {
      return /^\s*\|.+\|\s*$/.test(line);
    }

    function isTableSep(line) {
      return /^\s*\|?[\s:\-|]+\|?\s*$/.test(line) && line.includes('-');
    }

    function flushPendingH3Photos() {
      if (pendingH3Photos && pendingH3Photos.length && photoCtx) {
        out.push(photoCtx.renderInlineGroup(pendingH3Photos));
      }
      pendingH3Photos = null;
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
        flushPendingH3Photos();
        const headingText = trimmed.replace(/^###\s+/, '');
        out.push(`<h3 class="md-h3-slot">${formatH3Slot(headingText)}</h3>`);
        if (slotPhotoMap.has(i)) {
          pendingH3Photos = slotPhotoMap.get(i).photos;
        }
        i += 1;
        continue;
      }

      // Blockquote
      if (trimmed.startsWith('>')) {
        const qLines = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          const ql = lines[i].trim().replace(/^>\s?/, '');
          qLines.push(renderInlineMd(cleanMode ? cleanProseForReader(ql) : ql));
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
          <div class="md-table-wrap">
            <div class="md-table-hint" aria-hidden="true">${esc(t('table_scroll_hint'))}</div>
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
            const bulletLineIdx = i;
            const rawBulletText = cur.trim().replace(/^[-*]\s+/, '');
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
            if (cleanMode && isTechnicalPhotoMetaBullet(rawBulletText)) {
              continue;
            }
            const displayBullet = cleanMode ? cleanProseForReader(rawBulletText) : rawBulletText;
            const cleanSubs = cleanMode
              ? subItems.filter((si) => !isTechnicalPhotoMetaBullet(si)).map(cleanProseForReader)
              : subItems;
            const subHtml = cleanSubs.length
              ? `<${subOrdered ? 'ol' : 'ul'}>${cleanSubs.map((si) => `<li>${renderInlineMd(si)}</li>`).join('')}</${subOrdered ? 'ol' : 'ul'}>`
              : '';
            const itemCls = classifyListItem(rawBulletText);
            const slotMatch = slotPhotoMap.has(bulletLineIdx) ? slotPhotoMap.get(bulletLineIdx).photos : [];
            const inlinePhotoHtml = photoCtx && slotMatch.length ? photoCtx.renderInlineGroup(slotMatch) : '';
            items.push(`<li${itemCls ? ` class="${itemCls}"` : ''}>${renderInlineMd(displayBullet)}${subHtml}${inlinePhotoHtml}</li>`);
          } else {
            break;
          }
        }
        if (items.length) {
          out.push(`<ul class="md-list">${items.join('')}</ul>`);
        }
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          const itemText = lines[i].trim().replace(/^\d+\.\s+/, '');
          const displayText = cleanMode ? cleanProseForReader(itemText) : itemText;
          items.push(`<li>${renderInlineMd(displayText)}</li>`);
          i += 1;
        }
        out.push(`<ol class="md-list">${items.join('')}</ol>`);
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
        const pt = lines[i].trim();
        const cleanedPt = cleanMode ? cleanProseForReader(pt) : pt;
        if (cleanedPt) pLines.push(renderInlineMd(cleanedPt));
        i += 1;
      }
      if (pLines.length) {
        out.push(`<p>${pLines.join('<br/>')}</p>`);
      }
    }
    flushPendingH3Photos();
    return out.join('\n');
  }

  function renderVerbatimGrokDay(rawD, diaryRoot) {
    const d = getLocalizedDiary(rawD);
    const shaShort = d.sha256 ? d.sha256.slice(0, 12) : 'locked';
    const dayPhotos = Array.isArray(d.photos) ? d.photos : [];
    const photoCtx = buildPhotoWeaveContext(dayPhotos);

    const swatchesHtml =
      d.outfit_swatches && d.outfit_swatches.length
        ? `<div class="jp-palette-strip" aria-label="${esc(t('palette_label'))}">
             <span class="jp-palette-label">${esc(t('palette_label'))}</span>
             <div class="jp-palette-dots">
               ${d.outfit_swatches
                 .map((sw) => {
                   const lbl = String(sw.label || '').trim();
                   const hx = String(sw.hex || '').trim();
                   const isSameHex = !lbl || lbl.toUpperCase() === hx.toUpperCase();
                   const rawClean = isSameHex ? '' : lbl.replace(/\s*#[0-9a-fA-F]{3,6}/g, '').trim();
                   // Avoid leaking untranslated Chinese swatch names in Thai/JP mode; show crisp hex instead
                   const hasCjk = /[\u4E00-\u9FFF]/.test(rawClean);
                   const cleanLabel = state.lang !== 'zh' && hasCjk ? hx : rawClean;
                   return `
                   <button type="button" class="jp-swatch-chip" data-copy-hex="${esc(hx)}" title="${esc(cleanLabel ? `${cleanLabel} (${hx})` : hx)}">
                     <span class="jp-swatch-circle" style="background:${esc(hx)}"></span>
                     ${cleanLabel ? `<span class="jp-swatch-name">${esc(cleanLabel)}</span>` : ''}
                   </button>`;
                 })
                 .join('')}
             </div>
           </div>`
        : '';

    // Compact horizontal Filmstrip on mobile + balanced grid on desktop when <=4 photos
    const sortedPhotos = photoCtx.list;
    const fewPhotosCls = sortedPhotos.length <= 4 ? 'photo-filmstrip--few' : '';
    const fewSectionCls = sortedPhotos.length <= 4 ? 'photo-filmstrip-section--few' : '';
    let filmstripHtml = '';
    if (sortedPhotos.length) {
      filmstripHtml = `
        <section class="photo-filmstrip-section ${fewSectionCls}" aria-label="${esc(tf('contact_sheet_title', { n: sortedPhotos.length }))}">
          <div class="photo-filmstrip-head">
            <span class="photo-filmstrip-title">${esc(tf('contact_sheet_title', { n: sortedPhotos.length }))}</span>
            <span class="photo-filmstrip-hint"><span class="photo-filmstrip-hint-swipe">${esc(t('contact_sheet_swipe'))}</span>${esc(t('contact_sheet_tap'))}</span>
          </div>
          <div class="photo-filmstrip ${fewPhotosCls}">
            ${sortedPhotos
              .map((ph, idx) => {
                const { time, title } = splitPhotoCaption(ph.caption);
                const timeBadge = time || `#${String(idx + 1).padStart(2, '0')}`;
                const shortCap = title.replace(/[（(][^）)]*[）)]/g, '').trim();
                return `
                <button type="button"
                        class="filmstrip-card"
                        data-lightbox-src="${esc(ph.src)}"
                        data-lightbox-cap="${esc(ph.caption)}"
                        title="${esc(ph.caption)}">
                  <div class="filmstrip-thumb">
                    <img src="${esc(ph.src)}" alt="${esc(ph.caption)}" loading="eager" />
                  </div>
                  <div class="filmstrip-meta">
                    <span class="filmstrip-time">${esc(timeBadge)}</span>
                    <span class="filmstrip-cap">${esc(shortCap || ph.caption)}</span>
                  </div>
                </button>`;
              })
              .join('')}
          </div>
        </section>
      `;
    } else if (d.photo_sync_status === 'awaiting_photo_upload') {
      filmstripHtml = `
        <div class="photo-awaiting-notice">
          <strong>圖檔同步狀態：</strong>Day ${d.day} 文字原稿已完整歸檔；待補傳原圖後自動掛載顯示。
        </div>
      `;
    }

    const sectionCardTone = {
      outfit: 'md-section-card--lookbook',
      tips_for_chad: 'md-section-card--letter',
      reflection: 'md-section-card--oat',
      preview_or_summary: 'md-section-card--preview',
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

    const appendixKinds = new Set(['photos', 'travel_db_summary', 'sources', 'tbd']);
    const storyOrder = {
      timeline: 10,
      basic_info: 20,
      outfit: 30,
      tips_for_chad: 40,
      reflection: 50,
      preview_or_summary: 60
    };

    const allSections = Array.isArray(d.sections) ? d.sections : [];
    const mainSections = allSections
      .filter((sec) => !appendixKinds.has(sec.kind))
      .slice()
      .sort((a, b) => (storyOrder[a.kind] ?? 25) - (storyOrder[b.kind] ?? 25));
    const appendixSections = allSections.filter((sec) => appendixKinds.has(sec.kind));

    const renderSectionArticle = (sec) => {
      const cardCls = sectionCardTone[sec.kind] || '';
      const headCls = pillTone[sec.kind] || 'pill-heading--pine';
      const extraAction =
        sec.kind === 'travel_db_summary'
          ? `<button type="button" class="btn btn--sm btn--primary" data-open-travel-db="${d.day}">${esc(tf('btn_open_day_db', { d: d.day }))}</button>`
          : '';
      const swatchInsert = sec.kind === 'outfit' ? swatchesHtml : '';
      const isAppendix = appendixKinds.has(sec.kind);
      const isTimeline = sec.kind === 'timeline';
      const cleanedOrigHeading = isAppendix
        ? sec.heading
        : String(sec.heading || '').replace(/[（(]\s*SF-\d+[^）)]*[）)]/gi, '').trim();
      const localizedSecKey = `sec_${sec.kind || ''}`;
      const displayHeading =
        d.__translated && cleanedOrigHeading
          ? cleanedOrigHeading
          : state.lang !== 'zh' && I18N[state.lang] && I18N[state.lang][localizedSecKey]
          ? I18N[state.lang][localizedSecKey]
          : cleanedOrigHeading;
      return `
        <article class="md-section-card ${cardCls}" data-section-kind="${esc(sec.kind || 'other')}">
          <div class="md-section-head">
            <div class="pill-heading ${headCls}" style="margin-bottom:0;">${esc(displayHeading)}</div>
            ${extraAction}
          </div>
          ${swatchInsert}
          <div class="md-prose">${renderMarkdownBlock(sec.markdown, isTimeline ? photoCtx : null, {
            isTimeline,
            cleanReader: !isAppendix
          })}</div>
        </article>
      `;
    };

    const storyFirstSections = mainSections.filter((s) => (storyOrder[s.kind] ?? 25) < 30);
    const closingSections = mainSections.filter((s) => (storyOrder[s.kind] ?? 25) >= 30);

    const storyFirstHtml = storyFirstSections.map(renderSectionArticle).join('');
    const closingHtml = closingSections.map(renderSectionArticle).join('');
    const appendixSectionsHtml = appendixSections.map(renderSectionArticle).join('');

    const remainingPhotos = dayPhotos.filter((ph) => !photoCtx.placed.has(ph.src));
    const remainingPhotosHtml = remainingPhotos.length
      ? `
        <section class="grok-photo-section grok-photo-section--extra">
          <div class="jp-snap-head">
            <span class="jp-snap-eyebrow">${esc(t('snaps_eyebrow'))}</span>
            <span class="jp-snap-count">${esc(tf('snaps_count', { n: remainingPhotos.length }))}</span>
          </div>
          <div class="grok-photo-grid">
            ${remainingPhotos
              .map((ph, idx) =>
                renderPhotoCard(ph, {
                  inline: false,
                  tilt: idx % 2 === 0 ? 'left' : 'right'
                })
              )
              .join('')}
          </div>
        </section>
      `
      : '';

    const daysList = getTimelineDays().filter((x) => !x.awaiting_grok_drop);
    const curIdx = daysList.findIndex((x) => Number(x.day) === Number(d.day));
    const prevDayObj = curIdx > 0 ? daysList[curIdx - 1] : null;
    const nextDayObj = curIdx >= 0 && curIdx < daysList.length - 1 ? daysList[curIdx + 1] : null;
    const dayDb = getDayDbSummary(d.day);
    const totalPitfalls = state.travelDb?.stats?.pitfalls || 0;
    const totalCities = state.travelDb?.stats?.cities || 9;

    const leftFlipBtn = prevDayObj
      ? `<button type="button" class="day-flip-btn" data-flip-day="${prevDayObj.day}">
           <span class="day-flip-dir">${esc(t('flip_prev_dir'))}</span>
           <span class="day-flip-label">Day ${prevDayObj.day} · ${esc(dayShortLabel(prevDayObj.day, prevDayObj.short_label))}</span>
         </button>`
      : `<button type="button" class="day-flip-btn day-flip-btn--accent" data-open-travel-db="all">
           <span class="day-flip-dir">${esc(t('flip_db_dir'))}</span>
           <span class="day-flip-label">${esc(tf('flip_db_label', { cities: totalCities, pitfalls: totalPitfalls }))}</span>
         </button>`;

    const rightFlipBtn = nextDayObj
      ? `<button type="button" class="day-flip-btn day-flip-btn--next" data-flip-day="${nextDayObj.day}">
           <span class="day-flip-dir">${esc(t('flip_next_dir'))}</span>
           <span class="day-flip-label">Day ${nextDayObj.day} · ${esc(dayShortLabel(nextDayObj.day, nextDayObj.short_label))}</span>
         </button>`
      : dayDb && dayDb.pitfalls > 0
      ? `<button type="button" class="day-flip-btn day-flip-btn--next day-flip-btn--pitfall" data-open-travel-db="${d.day}" data-open-pitfall="1">
           <span class="day-flip-dir">${esc(tf('flip_pitfall_dir', { d: d.day }))}</span>
           <span class="day-flip-label">${esc(tf('flip_pitfall_label', { p: dayDb.pitfalls, t: dayDb.total }))}</span>
         </button>`
      : `<button type="button" class="day-flip-btn day-flip-btn--next day-flip-btn--accent" data-flip-day="1">
           <span class="day-flip-dir">${esc(t('flip_restart_dir'))}</span>
           <span class="day-flip-label">${esc(t('flip_restart_label'))}</span>
         </button>`;

    const dayFlipHtml = `
        <nav class="day-flip-bar" aria-label="Previous and next day navigation">
          ${leftFlipBtn}
          ${rightFlipBtn}
        </nav>`;

    const archiveNotes = (d.meta?.intro_bullets || []).filter((b) =>
      /(來源備註|Drive|Grok|手帳 Page|角色設定|dandan_01)/i.test(b)
    );

    diaryRoot.innerHTML = `
      ${filmstripHtml}

      <div class="md-section-stack">
        ${storyFirstHtml}
      </div>

      ${remainingPhotosHtml}

      <div class="md-section-stack md-section-stack--closing">
        ${closingHtml}
      </div>

      ${dayFlipHtml}

      <details class="archive-verify-drawer editorial-appendix-drawer">
        <summary class="archive-verify-summary">
          <span>${esc(tf('appendix_summary', { d: d.day }))}</span>
          <span class="archive-verify-toggle">${esc(t('appendix_toggle'))}</span>
        </summary>
        <div class="archive-verify-body">
          ${appendixSectionsHtml}
          <div class="verbatim-lock-meta" style="margin-top:14px;">
            <span class="status-badge status-badge--moss">${esc(tf('appendix_verified', { sha: shaShort }))}</span>
          </div>
          ${
            state.lang !== 'zh'
              ? `<p class="archive-verify-note">${esc(t('appendix_disclaimer'))}</p>`
              : d.meta?.disclaimer
              ? `<p class="archive-verify-note">${renderInlineMd(d.meta.disclaimer).replace(/\n/g, '<br/>')}</p>`
              : ''
          }
          ${
            archiveNotes.length
              ? `<ul class="archive-verify-list">${archiveNotes.map((n) => `<li>${renderInlineMd(n)}</li>`).join('')}</ul>`
              : ''
          }
          <div class="verbatim-lock-actions">
            ${
              d.raw_archive_path
                ? `<a class="btn btn--sm" href="./${esc(d.raw_archive_path)}" target="_blank" rel="noopener noreferrer">${esc(t('btn_view_raw_md'))}</a>`
                : ''
            }
            ${
              d.grok_page_url && d.grok_page_url.startsWith('http')
                ? `<a class="btn btn--sm" href="${esc(d.grok_page_url)}" target="_blank" rel="noopener noreferrer">${esc(t('btn_grok_page'))}</a>`
                : ''
            }
            <button type="button" class="btn btn--sm" id="btn-copy-raw-md">${esc(t('btn_copy_raw_md'))}</button>
          </div>
        </div>
      </details>
    `;

    diaryRoot.querySelectorAll('[data-lightbox-src]').forEach((el) => {
      el.addEventListener('click', () => openLightbox(el.dataset.lightboxSrc, el.dataset.lightboxCap));
    });

    diaryRoot.querySelectorAll('[data-copy-hex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        copyText(btn.dataset.copyHex, `已複製穿搭色碼 ${btn.dataset.copyHex}`);
      });
    });

    diaryRoot.querySelectorAll('[data-open-travel-db]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rawTarget = btn.dataset.openTravelDb;
        const targetDay = rawTarget === 'all' ? 'all' : Number(rawTarget) || 'all';
        const pitOnly = btn.dataset.openPitfall === '1';
        state.viewMode = 'travel-db';
        state.dbDay = targetDay;
        state.dbCity = 'all';
        state.dbCategory = 'all';
        state.dbPitfallOnly = pitOnly;
        state.dbPitfallHighOnly = false;
        state.dbSavedOnly = false;
        state.dbQuery = '';
        renderViewModeBar();
        renderTravelDatabase();
        document.getElementById('travel-db-root')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    diaryRoot.querySelectorAll('[data-flip-day]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const td = Number(btn.dataset.flipDay);
        if (!td || td === state.currentDayNum) return;
        await loadDayData(td);
        state.engine.updateBrowserUrl({ day: td, includeRev: false });
        renderAll();
        document.getElementById('header-root')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        showToast(`已翻到 Day ${td} 手帳`);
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
    const params = new URLSearchParams(window.location.search);
    const showAdmin = params.get('admin') === '1' || params.get('studio') === '1';
    document.querySelectorAll('.is-admin-only').forEach((el) => {
      el.hidden = !showAdmin;
    });
    document.getElementById('footer-root').innerHTML = `
      <div class="colophon-eyebrow">DANDAN TECHO · XINJIANG WINTER 2027</div>
      <div class="footer-sync-bar">
        <span class="colophon-meta-item" id="footer-date-sync">${esc(t('footer_brand'))}</span>
        <span class="colophon-sep">·</span>
        <span class="colophon-meta-item">${esc(t('footer_sub'))}</span>
        <span class="colophon-sep">·</span>
        <span class="colophon-meta-item">${esc(tf('footer_updated', { date: m.updated_date }))}</span>
      </div>
      <p class="colophon-note">
        ${esc(t('footer_note'))}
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

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (state.splashOpen) {
          dismissCoverSplash('esc');
          return;
        }
        const anyOpen = document.querySelector('.modal-backdrop.is-open, .lightbox-backdrop.is-open');
        if (anyOpen) closeModals();
      }
    });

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

    const tabDiary = document.getElementById('tab-mode-diary');
    const tabDb = document.getElementById('tab-mode-travel-db');
    if (tabDiary) tabDiary.textContent = t('tab_diary');
    if (tabDb) tabDb.textContent = t('tab_travel_db');

    document.querySelectorAll('[data-view-mode]').forEach((btn) => {
      const active = btn.dataset.viewMode === state.viewMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (diarySheet) diarySheet.style.display = isDb ? 'none' : '';
    if (dayNav) dayNav.style.display = isDb ? 'none' : '';
    if (dbRoot) dbRoot.style.display = isDb ? '' : 'none';
    renderFloatingDock();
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

  function formatVerifiedStatus(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    const dateMatch = s.match(/\(([^)]+)\)/);
    const dt = dateMatch ? ` · ${dateMatch[1]}` : '';
    if (/^verified\b/i.test(s)) return `✓ 已核實${dt}`;
    if (/^partial_tbd\b/i.test(s)) return `⚡ 待現場再核${dt}`;
    if (/^estimated\b/i.test(s)) return `≈ 參考估算${dt}`;
    return s;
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
    const activeDay = state.dbDay && state.dbDay !== 'all' ? Number(state.dbDay) : 'all';
    const savedOnly = Boolean(state.dbSavedOnly);
    const pitfallOnly = Boolean(state.dbPitfallOnly);
    const pitfallHighOnly = Boolean(state.dbPitfallHighOnly);
    const savedSet = state.savedDbIds instanceof Set ? state.savedDbIds : new Set();

    const recordSets = [
      { cat: 'destinations', badge: t('db_badge_destinations'), tone: 'mist', items: db.destinations || [] },
      { cat: 'restaurants', badge: t('db_badge_restaurants'), tone: 'terracotta', items: db.restaurants || [] },
      { cat: 'hotels', badge: t('db_badge_hotels'), tone: 'pine', items: db.hotels || [] },
      { cat: 'attractions', badge: t('db_badge_attractions'), tone: 'moss', items: db.attractions || [] },
      { cat: 'packing_and_tips', badge: t('db_badge_packing_and_tips'), tone: 'mustard', items: db.packing_and_tips || [] }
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

    const filteredEntries = [];
    recordSets.forEach((group) => {
      if (activeCat !== 'all' && activeCat !== group.cat) return;
      group.items.forEach((rawRec) => {
        const recDay = Number(rawRec.source_day || rawRec.day || 0);
        if (activeDay !== 'all' && recDay !== activeDay) return;
        if (activeCity !== 'all' && (rawRec.city || '其他') !== activeCity) return;
        if (savedOnly && !savedSet.has(rawRec.id)) return;
        if (pitfallOnly && !rawRec.is_pitfall) return;
        if (pitfallOnly && pitfallHighOnly && rawRec.pitfall_severity !== 'high') return;
        const rec = getLocalizedTravelRecord(rawRec);
        if (q) {
          const hay = (JSON.stringify(rawRec) + ' ' + JSON.stringify(rec)).toLowerCase();
          if (!hay.includes(q)) return;
        }
        filteredEntries.push({ group, rec, rawRec });
      });
    });

    if (pitfallOnly) {
      filteredEntries.sort((a, b) => {
        const ra = a.rec.pitfall_severity === 'high' ? 0 : 1;
        const rb = b.rec.pitfall_severity === 'high' ? 0 : 1;
        if (ra !== rb) return ra - rb;
        return (a.rec.source_day || 0) - (b.rec.source_day || 0);
      });
    }

    const cats = [
      { key: 'all', label: `${t('db_cat_all')} (${db.stats?.total_records || 0})` },
      { key: 'restaurants', label: `${t('db_cat_restaurants')} (${db.stats?.restaurants || 0})` },
      { key: 'hotels', label: `${t('db_cat_hotels')} (${db.stats?.hotels || 0})` },
      { key: 'attractions', label: `${t('db_cat_attractions')} (${db.stats?.attractions || 0})` },
      { key: 'destinations', label: `${t('db_cat_destinations')} (${db.stats?.destinations || 0})` },
      { key: 'packing_and_tips', label: `${t('db_cat_packing_and_tips')} (${db.stats?.packing_and_tips || 0})` }
    ];

    const isFiltered =
      activeDay !== 'all' || activeCat !== 'all' || activeCity !== 'all' || pitfallOnly || savedOnly || Boolean(q);
    const activeFilterBits = [];
    if (activeDay !== 'all') activeFilterBits.push(`Day ${activeDay}`);
    if (savedOnly) activeFilterBits.push(t('db_filter_saved'));
    if (activeCity !== 'all') activeFilterBits.push(cityLabel(activeCity));
    if (pitfallOnly) activeFilterBits.push(pitfallHighOnly ? t('db_filter_pitfall_high') : t('db_filter_pitfall'));
    if (activeCat !== 'all') {
      const foundCat = cats.find((c) => c.key === activeCat);
      if (foundCat) activeFilterBits.push(foundCat.label.replace(/\s*\(\d+\)$/, ''));
    }
    if (q) activeFilterBits.push(`“${state.dbQuery}”`);
    const maxDay = state.daysIndex?.default_day || 9;
    const filterSummaryLabel = activeFilterBits.length ? activeFilterBits.join(' · ') : tf('db_filter_all_days', { maxDay });

    const cards = filteredEntries.map(({ group, rec, rawRec }) => {
      const title = rec.name || rec.title || rec.route || rec.id;
      const rawTitle = (rawRec && (rawRec.name || rawRec.title || rawRec.route)) || title;
      const isSaved = savedSet.has(rec.id);
      const pitfallText = String(rec.tips_or_pitfalls || '').trim();
      let rows = [];
      if (group.cat === 'destinations') {
        rows = [
          [t('db_kv_route'), rec.route && String(rec.route).trim() !== String(title).trim() ? rec.route : ''],
          [t('db_kv_transport'), rec.road_and_transport],
          [t('db_kv_price'), rec.price],
          [t('db_kv_weather'), rec.weather]
        ];
      } else if (group.cat === 'restaurants') {
        rows = [
          [t('db_kv_address'), rec.address],
          [t('db_kv_dishes'), rec.signature_dishes],
          [t('db_kv_price'), rec.price],
          [t('db_kv_hours'), rec.hours],
          [t('db_kv_phone'), rec.phone]
        ];
      } else if (group.cat === 'hotels') {
        rows = [
          [t('db_kv_region'), rec.region],
          [t('db_kv_room'), rec.room_type],
          [t('db_kv_price'), rec.price],
          [t('db_kv_heating'), rec.heating_and_facilities]
        ];
      } else if (group.cat === 'attractions') {
        rows = [
          [t('db_kv_address'), rec.address],
          [t('db_kv_ticket'), rec.price || rec.ticket_price],
          [t('db_kv_open'), rec.hours || rec.best_time],
          [t('db_kv_transport'), rec.transport]
        ];
      } else {
        rows = [
          [t('db_kv_category'), [rec.category, rec.region].filter((x) => x && x !== '待補').join(' · ')],
          [t('db_kv_price'), rec.price],
          [t('db_kv_temp'), rec.temp_range],
          [t('db_kv_detail'), !pitfallText ? rec.detail : '']
        ];
      }

      const cleanRows = rows.filter((r) => {
        const val = String(r[1] || '').trim();
        return val && val !== '待補' && val !== '·';
      });

      const kvHtml = cleanRows.length
        ? `<div class="db-kv-list">${cleanRows
            .map(
              (r) => `
          <div class="db-kv-row">
            <span class="db-kv-k">${esc(r[0])}</span>
            <span class="db-kv-v">${renderInlineMd(r[1])}</span>
          </div>`
            )
            .join('')}</div>`
        : '';

      const pitfallCalloutHtml =
        pitfallText && pitfallText !== '待補'
          ? `<div class="db-pitfall-callout ${rec.is_pitfall ? 'db-pitfall-callout--warn' : ''}">
               <span class="db-pitfall-callout-label">${esc(rec.is_pitfall ? (rec.pitfall_severity === 'high' ? t('db_callout_high') : t('db_callout_caution')) : t('db_callout_note'))}</span>
               <p class="db-pitfall-callout-body">${renderInlineMd(pitfallText)}</p>
             </div>`
          : '';

      const srcDay = rec.source_day || rec.day;
      const cleanTitleForMap = String(rawTitle || '')
        .replace(/[（(][^）)]*(?:待補|示意|同款|參考|備註)[^）)]*[）)]/g, '')
        .replace(/[（(][^）)]*[）)]/g, '')
        .trim();
      const isPoiCat = ['restaurants', 'hotels', 'attractions'].includes(group.cat);
      const hasUsablePoi = isPoiCat && cleanTitleForMap && !/待補/.test(cleanTitleForMap);
      const copyAddrTarget = [
        cleanTitleForMap || rawTitle,
        rawRec && rawRec.address && rawRec.address !== '待補' ? rawRec.address : (rawRec && rawRec.region) || rawRec?.city || ''
      ]
        .filter(Boolean)
        .join(' ');
      const amapQuery = encodeURIComponent(`${(rawRec && rawRec.city) || '新疆'} ${cleanTitleForMap || rawTitle}`);
      const amapUrl = `https://uri.amap.com/search?keyword=${amapQuery}`;
      const mapsBtn =
        hasUsablePoi && rec.maps_url && rec.maps_url.startsWith('http')
          ? `<a class="btn btn--sm" href="${esc(rec.maps_url)}" target="_blank" rel="noopener noreferrer">Google Maps</a>`
          : '';
      const rawPhone = String(rec.phone || '').trim();
      const phoneMatch = rawPhone && !/待補/.test(rawPhone) ? rawPhone.match(/\+?[\d\- ]{7,}/) : null;
      const telHref = phoneMatch ? `tel:${phoneMatch[0].replace(/\s+/g, '')}` : '';
      const callBtn = telHref
        ? `<a class="btn btn--sm btn--call" href="${esc(telHref)}" title="${esc(rawPhone)}">${esc(t('db_btn_call'))}</a>`
        : '';
      const destCopyText = [
        `[${rec.city || '新疆'} · Day ${srcDay}] ${title}`,
        rec.road_and_transport ? `交通：${rec.road_and_transport}` : '',
        rec.tips_or_pitfalls ? `避雷：${rec.tips_or_pitfalls}` : ''
      ]
        .filter(Boolean)
        .join('\n');

      const cardExtraCls = rec.is_pitfall
        ? rec.pitfall_severity === 'high'
          ? 'db-record-card--pitfall-high'
          : 'db-record-card--pitfall-caution'
        : '';

      const eyebrowParts = [cityLabel(rec.city), `Day ${srcDay}`, group.badge].filter(Boolean);

      return `
        <article class="db-record-card ${cardExtraCls}">
          <div class="db-record-head">
            <div class="db-record-eyebrow">
              <span class="db-eyebrow-dot db-eyebrow-dot--${group.tone}" aria-hidden="true"></span>
              <span>${esc(eyebrowParts.join(' · '))}</span>
            </div>
            <button type="button"
                    class="db-star-btn ${isSaved ? 'is-saved' : ''}"
                    data-db-star="${esc(rec.id)}"
                    aria-pressed="${isSaved}"
                    title="${esc(isSaved ? t('db_star_saved') : t('db_star_add'))}">
              ${esc(isSaved ? t('db_star_saved') : t('db_star_add'))}
            </button>
          </div>
          <h3 class="db-record-title">${esc(title)}</h3>
          ${kvHtml}
          ${pitfallCalloutHtml}
          <div class="db-card-actions">
            ${
              hasUsablePoi
                ? `<button type="button" class="btn btn--sm" data-copy-addr="${esc(copyAddrTarget)}">${esc(t('db_btn_copy_addr'))}</button>
                   <a class="btn btn--sm" href="${esc(amapUrl)}" target="_blank" rel="noopener noreferrer">${esc(t('db_btn_amap'))}</a>`
                : group.cat === 'destinations'
                ? `<button type="button" class="btn btn--sm" data-copy-route="${esc(destCopyText)}">${esc(t('db_btn_copy_route'))}</button>`
                : ''
            }
            ${callBtn}
            ${mapsBtn}
            <button type="button" class="btn btn--sm btn--ghost" data-db-jump-day="${srcDay}">${esc(tf('db_btn_jump_day', { d: srcDay }))}</button>
          </div>
        </article>
      `;
    });

    const totalPitfalls = db.stats?.pitfalls || 0;
    const highPitfalls = db.stats?.high_pitfalls || 0;

    root.innerHTML = `
      <div class="db-compact-header">
        <div class="db-compact-title-row">
          <h2 class="db-compact-title">${esc(t('db_title'))}</h2>
          <span class="db-compact-count">${esc(tf('db_count_meta', { maxDay, cities: cityList.length, pitfalls: totalPitfalls }))}</span>
        </div>
        <p class="db-compact-sub">${t('db_sub')}</p>
      </div>

      ${
        activeDay !== 'all'
          ? `
          <div class="db-day-scope-banner">
            <span>${tf('db_scope_banner', { d: activeDay, n: filteredEntries.length })}</span>
            <div class="db-day-scope-actions">
              <button type="button" class="btn btn--sm" id="btn-back-to-scoped-day">${esc(tf('db_back_day', { d: activeDay }))}</button>
              <button type="button" class="btn btn--sm btn--primary" id="btn-clear-day-scope">${esc(tf('db_show_all_days', { maxDay }))}</button>
            </div>
          </div>`
          : ''
      }

      <div class="db-toolbar">
        <input type="search" class="db-search-input" id="db-search-input" value="${esc(state.dbQuery || '')}" placeholder="${esc(t('db_search_placeholder'))}" />
        <button type="button" class="btn btn--sm btn--primary" id="btn-copy-checklist-md">${esc(t('db_btn_checklist'))}</button>
      </div>

      <div class="db-filter-row db-filter-row--scroll" role="group" aria-label="Quick filters and categories">
        <button type="button"
                class="db-pitfall-pill ${pitfallOnly ? 'is-active' : ''}"
                id="btn-toggle-pitfall"
                aria-pressed="${pitfallOnly}">
          ${esc(tf('db_btn_pitfall', { n: totalPitfalls }))}
        </button>
        ${
          pitfallOnly
            ? `<button type="button"
                       class="db-pitfall-subpill ${pitfallHighOnly ? 'is-active' : ''}"
                       id="btn-toggle-pitfall-high"
                       aria-pressed="${pitfallHighOnly}">
                 ${esc(tf('db_btn_pitfall_high', { n: highPitfalls }))}
               </button>`
            : ''
        }
        <button type="button"
                class="db-filter-pill db-saved-pill ${savedOnly ? 'is-active' : ''}"
                id="btn-toggle-saved"
                aria-pressed="${savedOnly}">
          ${esc(tf('db_btn_saved', { n: savedSet.size }))}
        </button>
        ${cats
          .map(
            (c) => `
            <button type="button" class="db-filter-pill ${activeCat === c.key ? 'is-active' : ''}" data-db-cat="${c.key}">
              ${esc(c.label)}
            </button>`
          )
          .join('')}
      </div>

      <div class="db-filter-row db-filter-row--scroll" role="group" aria-label="Filter by city">
        <button type="button" class="db-city-pill ${activeCity === 'all' ? 'is-active' : ''}" data-db-city="all">
          ${esc(tf('db_all_cities', { n: pitfallOnly ? totalPitfalls : db.stats?.total_records || 0 }))}
        </button>
        ${cityList
          .map(
            (c) => `
            <button type="button" class="db-city-pill ${activeCity === c.city ? 'is-active' : ''}" data-db-city="${esc(c.city)}">
              ${esc(cityLabel(c.city))} (${pitfallOnly ? c.pitfall_count : c.count})
            </button>`
          )
          .join('')}
      </div>

      <div class="db-active-summary" id="db-active-summary">
        <span>${tf('db_showing', { label: esc(filterSummaryLabel), n: filteredEntries.length })}</span>
        <div class="db-active-summary-right">
          ${isFiltered ? `<button type="button" class="btn btn--sm" id="btn-reset-db-filters">${esc(t('db_clear_filters'))}</button>` : ''}
          <details class="db-export-menu">
            <summary class="btn btn--sm">${esc(t('db_export_menu'))}</summary>
            <div class="db-export-dropdown">
              <button type="button" class="btn btn--sm" id="btn-export-checklist-md">${esc(t('db_export_md'))}</button>
              <button type="button" class="btn btn--sm" id="btn-export-travel-db">${esc(isFiltered ? tf('db_export_json_filtered', { n: filteredEntries.length }) : t('db_export_json_all'))}</button>
              <a class="btn btn--sm" href="./data/travel-database.json" target="_blank" rel="noopener noreferrer">${esc(t('db_view_json_api'))}</a>
            </div>
          </details>
        </div>
      </div>

      <div class="db-card-grid">
        ${cards.length ? cards.join('') : `<div class="awaiting-drop-card">${esc(t('db_empty'))}</div>`}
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

    const backDayBtn = document.getElementById('btn-back-to-scoped-day');
    if (backDayBtn && activeDay !== 'all') {
      backDayBtn.addEventListener('click', async () => {
        state.viewMode = 'diary';
        if (Number(state.currentDayNum) !== activeDay) {
          await loadDayData(activeDay);
        }
        renderAll();
        document.getElementById('header-root')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    const clearDayBtn = document.getElementById('btn-clear-day-scope');
    if (clearDayBtn) {
      clearDayBtn.addEventListener('click', () => {
        state.dbDay = 'all';
        renderTravelDatabase();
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

    const savedBtn = document.getElementById('btn-toggle-saved');
    if (savedBtn) {
      savedBtn.addEventListener('click', () => {
        state.dbSavedOnly = !state.dbSavedOnly;
        renderTravelDatabase();
      });
    }

    const resetFilterBtn = document.getElementById('btn-reset-db-filters');
    if (resetFilterBtn) {
      resetFilterBtn.addEventListener('click', () => {
        state.dbDay = 'all';
        state.dbCity = 'all';
        state.dbCategory = 'all';
        state.dbPitfallOnly = false;
        state.dbPitfallHighOnly = false;
        state.dbSavedOnly = false;
        state.dbQuery = '';
        renderTravelDatabase();
      });
    }

    root.querySelectorAll('[data-db-star]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.dbStar;
        if (!id) return;
        if (state.savedDbIds.has(id)) {
          state.savedDbIds.delete(id);
          showToast(t('toast_saved_rm'));
        } else {
          state.savedDbIds.add(id);
          showToast(t('toast_saved_add'));
        }
        persistSavedDbIds(state.savedDbIds);
        renderTravelDatabase();
      });
    });

    root.querySelectorAll('[data-copy-addr]').forEach((btn) => {
      btn.addEventListener('click', () => {
        copyText(btn.dataset.copyAddr, t('toast_addr_copied'));
      });
    });

    root.querySelectorAll('[data-copy-route]').forEach((btn) => {
      btn.addEventListener('click', () => {
        copyText(btn.dataset.copyRoute, t('toast_route_copied'));
      });
    });

    root.querySelectorAll('[data-db-jump-day]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const td = Number(btn.dataset.dbJumpDay);
        state.viewMode = 'diary';
        await loadDayData(td);
        state.engine.updateBrowserUrl({ day: td, includeRev: false });
        renderAll();
        document.getElementById('header-root')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
        const slug = activeDay !== 'all' ? `day${activeDay}` : activeCity !== 'all' ? activeCity : pitfallOnly ? 'pitfalls' : 'all';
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
                day: activeDay,
                city: activeCity,
                category: activeCat,
                pitfall_only: pitfallOnly,
                pitfall_high_only: pitfallHighOnly,
                saved_only: savedOnly,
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

  function updateFloatingDockVisibility() {
    const dock = document.getElementById('floating-techo-dock');
    if (!dock) return;
    const show = window.scrollY > 340;
    dock.classList.toggle('is-visible', show);
    if (!show && state.floatingMenuOpen) {
      state.floatingMenuOpen = false;
      renderFloatingDock();
    }
  }

  function renderFloatingDock() {
    const dock = document.getElementById('floating-techo-dock');
    if (!dock || !state.daysIndex) return;
    const isDb = state.viewMode === 'travel-db';
    const daysList = getTimelineDays().filter((x) => !x.awaiting_grok_drop);

    const svgCal = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`;
    const svgBook = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`;

    const popoverHtml =
      !isDb && state.floatingMenuOpen
        ? `
        <div class="floating-popover-scrim" id="floating-popover-scrim" aria-hidden="true"></div>
        <div class="floating-day-popover" role="dialog" aria-label="Quick day switcher">
          <div class="floating-day-popover-head">
            <span class="floating-pop-title">${svgCal} ${esc(tf('dock_quick_title', { n: daysList.length }))}</span>
            <button type="button" class="floating-pop-close" id="btn-close-floating-pop" aria-label="Close">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>
          <div class="floating-day-grid">
            ${daysList
              .map(
                (item) => `
                <button type="button"
                        class="floating-day-chip ${item.day === state.currentDayNum ? 'is-active' : ''}"
                        data-float-day="${item.day}">
                  <span class="floating-day-chip-num">Day ${item.day}</span>
                  <span class="floating-day-chip-sub">${esc(dayShortLabel(item.day, item.short_label))}</span>
                </button>`
              )
              .join('')}
          </div>
          <div class="floating-day-footer">
            <button type="button" class="btn btn--sm" id="btn-float-open-db">${esc(t('dock_open_db'))}</button>
            <button type="button" class="btn btn--sm btn--danger" id="btn-float-open-pitfalls">${esc(t('dock_open_pitfalls'))}</button>
          </div>
        </div>`
        : '';

    dock.innerHTML = `
      ${popoverHtml}
      <div class="floating-dock-bar">
        ${
          isDb
            ? `<button type="button" class="floating-dock-btn floating-dock-btn--day" id="btn-float-back-diary" title="${esc(tf('dock_back_day', { d: state.currentDayNum }))}">
                 ${svgBook} ${esc(tf('dock_back_day', { d: state.currentDayNum }))}
               </button>`
            : `<button type="button"
                       class="floating-dock-btn floating-dock-btn--day ${state.floatingMenuOpen ? 'is-open' : ''}"
                       id="btn-float-toggle-days"
                       aria-expanded="${Boolean(state.floatingMenuOpen)}"
                       title="${esc(tf('dock_day_btn', { d: state.currentDayNum }))}">
                 ${svgCal} ${esc(tf('dock_day_btn', { d: state.currentDayNum }))}
               </button>`
        }
        <button type="button" class="floating-dock-btn floating-dock-btn--top" id="btn-float-scroll-top" aria-label="Back to top" title="Back to top">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>
        </button>
      </div>
    `;

    const scrim = document.getElementById('floating-popover-scrim');
    if (scrim) {
      scrim.addEventListener('click', () => {
        state.floatingMenuOpen = false;
        renderFloatingDock();
      });
    }

    const toggleBtn = document.getElementById('btn-float-toggle-days');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.floatingMenuOpen = !state.floatingMenuOpen;
        renderFloatingDock();
      });
    }

    const closeBtn = document.getElementById('btn-close-floating-pop');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        state.floatingMenuOpen = false;
        renderFloatingDock();
      });
    }

    const backDiaryBtn = document.getElementById('btn-float-back-diary');
    if (backDiaryBtn) {
      backDiaryBtn.addEventListener('click', () => {
        state.viewMode = 'diary';
        state.floatingMenuOpen = false;
        renderViewModeBar();
        renderFloatingDock();
        document.getElementById('header-root')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    const openDbBtn = document.getElementById('btn-float-open-db');
    if (openDbBtn) {
      openDbBtn.addEventListener('click', () => {
        state.floatingMenuOpen = false;
        state.viewMode = 'travel-db';
        state.dbDay = 'all';
        state.dbPitfallOnly = false;
        renderViewModeBar();
        renderTravelDatabase();
        renderFloatingDock();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    const openPitBtn = document.getElementById('btn-float-open-pitfalls');
    if (openPitBtn) {
      openPitBtn.addEventListener('click', () => {
        state.floatingMenuOpen = false;
        state.viewMode = 'travel-db';
        state.dbDay = 'all';
        state.dbCity = 'all';
        state.dbCategory = 'all';
        state.dbPitfallOnly = true;
        state.dbPitfallHighOnly = false;
        state.dbSavedOnly = false;
        renderViewModeBar();
        renderTravelDatabase();
        renderFloatingDock();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    dock.querySelectorAll('[data-float-day]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const td = Number(btn.dataset.floatDay);
        state.floatingMenuOpen = false;
        if (td && td !== state.currentDayNum) {
          await loadDayData(td);
          state.engine.updateBrowserUrl({ day: td, includeRev: false });
          renderAll();
          showToast(tf('toast_switched_day', { d: td }));
        } else {
          renderFloatingDock();
        }
        document.getElementById('header-root')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    const topBtn = document.getElementById('btn-float-scroll-top');
    if (topBtn) {
      topBtn.addEventListener('click', () => {
        state.floatingMenuOpen = false;
        renderFloatingDock();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    updateFloatingDockVisibility();
  }

  function bindFloatingDockEvents() {
    window.addEventListener('scroll', updateFloatingDockVisibility, { passive: true });
    document.addEventListener('click', (e) => {
      if (!state.floatingMenuOpen) return;
      const dock = document.getElementById('floating-techo-dock');
      if (dock && !dock.contains(e.target)) {
        state.floatingMenuOpen = false;
        renderFloatingDock();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.floatingMenuOpen) {
        state.floatingMenuOpen = false;
        renderFloatingDock();
      }
    });
  }

  function renderAll() {
    applyDocumentLang();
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
    renderFloatingDock();
    renderFooter();
  }

  async function init() {
    try {
      applyDocumentLang();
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
      state.dbDay = 'all';
      state.dbCategory = 'all';
      state.dbCity = 'all';
      state.dbPitfallOnly = false;
      state.dbPitfallHighOnly = false;
      state.dbSavedOnly = false;
      state.dbQuery = '';
      state.floatingMenuOpen = false;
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
      await Promise.all([
        loadDayData(requestedDay),
        state.lang !== 'zh' ? ensureTravelDbTranslation(state.lang) : Promise.resolve(null)
      ]);
      state.diffAfterId = state.engine.getCurrentRevision().revision_id;

      document.querySelectorAll('[data-view-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.viewMode = btn.dataset.viewMode;
          state.floatingMenuOpen = false;
          if (state.viewMode === 'travel-db') {
            state.dbDay = 'all';
          }
          renderViewModeBar();
          if (state.viewMode === 'travel-db') renderTravelDatabase();
          renderFloatingDock();
        });
      });

      window.__DANDAN_APP__ = {
        get engine() { return state.engine; },
        get data() { return state.engine.data; },
        get travelDb() { return state.travelDb; },
        get currentDay() { return state.currentDayNum; },
        get lang() { return state.lang; },
        get viewMode() { return state.viewMode; },
        get dbDay() { return state.dbDay; },
        get dbCity() { return state.dbCity; },
        get dbPitfallOnly() { return state.dbPitfallOnly; },
        get dbSavedOnly() { return state.dbSavedOnly; },
        get splashOpen() { return Boolean(state.splashOpen); },
        get splashDismissedReason() { return state.splashDismissedReason || null; },
        setLanguage,
        openCoverSplash,
        dismissCoverSplash,
        loadDayData,
        renderAll
      };

      bindGlobalModals();
      bindFloatingDockEvents();
      renderAll();

      // Open Full-Screen MP4 Covering Page on entry unless explicitly skipped via URL
      const skipCover = params.get('skip') === '1' || params.get('skip_cover') === '1';
      if (!skipCover) {
        openCoverSplash({ unmuted: false });
      }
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
