/**
 * app.js
 * Pure data-driven UI renderer for 《蛋蛋ちゃん の 手帳 · 新疆篇》.
 * All character outfits, revisions, palettes, DNA, and diary entries come
 * exclusively from CHARACTER_DATA and DIARY_DATA JSON.
 */
(function () {
  'use strict';

  const state = {
    engine: null,
    diary: null,
    lang: 'zh',
    diffBeforeId: 'v1.0',
    diffAfterId: null,
    viewingCanonSheetId: null
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function t(key) {
    const dict = state.diary?.i18n?.[state.lang] || state.diary?.i18n?.zh || {};
    return dict[key] || key;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('app-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2800);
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
      showToast('請手動選取並複製連結');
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
      case 'moon':
      default:
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z"/></svg>`;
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

  function renderHeader() {
    const m = state.diary.meta;
    const engine = state.engine;
    const curRev = engine.getCurrentRevision();
    const dna = engine.data.immutable_dna;

    const bookTab = document.getElementById('book-tab');
    if (bookTab) bookTab.textContent = m.book_badge;

    const prevBook = document.getElementById('prev-book-chip');
    if (prevBook) prevBook.textContent = `${t('nav_book1')} · ${dna.id}`;

    const headerDate = document.getElementById('header-date-sync');
    if (headerDate) {
      headerDate.textContent = `更新 ${m.updated_date} · 查證 ${m.verified_date}`;
    }

    document.getElementById('header-root').innerHTML = `
      <div class="techo-header">
        <div class="header-main">
          <div class="series-pill">${esc(m.series_title)}</div>
          <h1 class="hero-title">${esc(m.headline)}</h1>
          <div class="hero-meta-line">${esc(m.route_summary)}</div>
          <div class="hero-meta-line">${esc(m.wake_sleep)}</div>
        </div>
        <div class="stamp-seal" aria-label="Kanas Stamp">
          <span class="stamp-date">${esc(m.stamp_month_day)}</span>
          <span class="stamp-place">${esc(m.stamp_place)}</span>
        </div>
      </div>

      <div class="disclaimer-box">${esc(m.disclaimer)}</div>

      <div class="tag-row">
        ${m.tags
          .map((tag, idx) => {
            const tones = ['mist', 'pine', 'mustard', 'terracotta'];
            return `<span class="tag-chip tag-chip--${tones[idx % tones.length]}">${esc(tag)}</span>`;
          })
          .join('')}
      </div>

      <div class="intro-speech">
        <div class="mini-avatar-wrap">
          ${window.DanDanChibi.renderMiniAvatar(dna, curRev, state.engine.selectedExpressionId)}
        </div>
        <p>${esc(m.intro_bubble)}</p>
      </div>
    `;
  }

  function renderCharacterStudio() {
    const engine = state.engine;
    const data = engine.data;
    const dna = data.immutable_dna;
    const curRev = engine.getCurrentRevision();
    const isPreviewingOther = Boolean(engine.previewRevisionId && engine.previewRevisionId !== data.active_revision_id);
    const permanentUrl = engine.getPermanentUrl();
    const previewUrl = engine.getRevisionPreviewUrl(curRev.revision_id);

    if (!state.diffAfterId || !engine.findRevision(state.diffAfterId)) {
      state.diffAfterId = curRev.revision_id;
    }
    if (!engine.findRevision(state.diffBeforeId)) {
      state.diffBeforeId = data.revisions[0].revision_id;
    }

    const diffResult = engine.computeRevisionDiff(state.diffBeforeId, state.diffAfterId);
    const viewingSheet = state.viewingCanonSheetId
      ? dna.canon_reference_sheets.find((s) => s.id === state.viewingCanonSheetId)
      : null;

    const root = document.getElementById('character-studio-root');
    root.innerHTML = `
      <div class="section-eyebrow">${esc(t('char_studio_eyebrow'))}</div>
      <h2 class="section-title">
        <span>${esc(t('char_studio_title'))}</span>
        <span class="status-badge status-badge--moss">ID: ${esc(data.character_id)}</span>
        <span class="status-badge status-badge--mist">${esc(curRev.revision_id)}</span>
        ${engine.hasLocalOverride ? '<span class="status-badge status-badge--mustard">localStorage 已同步</span>' : ''}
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

        <!-- Version Evolution Axis -->
        <div class="evolution-axis-wrap">
          <div class="axis-header">
            <span class="axis-title">版本演進軸（Stage 1 → Stage 2 → Stage 3+ 漸進美化）</span>
            <span style="font-size:0.75rem;color:var(--ink-muted);">目前主版本：<strong>${esc(data.active_revision_id)}</strong>${isPreviewingOther ? `（正預覽 ${esc(curRev.revision_id)}）` : ''}</span>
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
            <button type="button" class="btn btn--danger btn--sm" id="btn-reset-local">${esc(t('reset_local_btn'))}</button>
          </div>
        </div>

        <!-- Main Showcase: Portrait + Locked Canon DNA -->
        <div class="showcase-grid">
          <div class="portrait-card">
            <div class="portrait-frame ${viewingSheet || curRev.revision_id === 'v1.0' ? 'portrait-frame--sheet' : ''}">
              <span class="portrait-stage-badge" id="portrait-stage-badge">
                ${viewingSheet ? `官方基準 ${esc(viewingSheet.code)}` : `${esc(curRev.revision_id)} · ${esc(curRev.stage_label)}`}
              </span>
              <img id="active-character-portrait" alt="DanDan Character Portrait" />
            </div>

            <div class="fallback-banner" id="portrait-fallback-banner" role="alert"></div>

            <p class="portrait-caption" id="portrait-caption">
              ${viewingSheet ? esc(viewingSheet.caption) : esc(curRev.portrait_caption)}
            </p>

            ${
              viewingSheet
                ? `<div style="margin-top:8px;"><button type="button" class="btn btn--sm btn--primary" id="btn-exit-canon-view">返回 ${esc(curRev.revision_id)} 版本圖</button></div>`
                : ''
            }

            <div class="canon-strip-label">官方 6 張防走樣基準原圖（點擊比對）</div>
            <div class="canon-strip" id="canon-ref-strip">
              ${dna.canon_reference_sheets
                .map(
                  (sheet) => `
                  <button type="button"
                          class="canon-thumb ${state.viewingCanonSheetId === sheet.id ? 'is-viewing' : ''}"
                          data-sheet-id="${esc(sheet.id)}"
                          title="${esc(sheet.label)}">
                    <img src="${esc(sheet.src)}" alt="${esc(sheet.label)}" loading="lazy" />
                    <span>${esc(sheet.code)} · ${esc(sheet.label)}</span>
                  </button>`
                )
                .join('')}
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
                <span class="dna-key">年齡體型</span>
                <span class="dna-val">${esc(dna.age)} 歲（${esc(dna.grade)} · ${esc(dna.height_cm)}cm）· <strong>唔飲酒</strong></span>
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
                <span class="dna-key">五官特徵</span>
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
                ${window.DanDanChibi.renderFullChibi(dna, curRev, engine.selectedExpressionId)}
              </div>
              <div class="chibi-sync-info">
                <h4>Q 版同步驗證（${esc(curRev.revision_id)}）</h4>
                <p>髮色實時綁定 <code>${esc(dna.hair.color_hex)}</code>，穿搭隨 <code>CHARACTER_DATA</code> 版本切換同步更新。</p>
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
                <span class="diff-field-label">LOCKED CANON DNA（主連結・銀灰髮 #C2C2C6・暖灰棕眼・15歲唔飲酒）</span>
                <span class="status-badge status-badge--moss">LOCKED · 零走樣</span>
              </div>
              <div class="diff-cols">
                <div class="diff-cell"><span class="diff-cell-tag">${esc(diffResult.baseRev.revision_id)}</span><code>?id=${esc(data.character_id)}</code> · 銀灰短微捲鮑伯頭 (${esc(dna.hair.color_hex)})</div>
                <div class="diff-cell"><span class="diff-cell-tag">${esc(diffResult.targetRev.revision_id)}</span><code>?id=${esc(data.character_id)}</code> · 銀灰短微捲鮑伯頭 (${esc(dna.hair.color_hex)})</div>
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

    // Bind Portrait Image with Canon Fallback
    const portraitImg = document.getElementById('active-character-portrait');
    const fallbackBanner = document.getElementById('portrait-fallback-banner');
    const targetSrc = viewingSheet ? viewingSheet.src : curRev.portrait_url;
    const targetAlt = viewingSheet ? viewingSheet.label : `${dna.name_en} ${curRev.revision_id} ${curRev.title}`;
    engine.applyImageWithCanonFallback(portraitImg, fallbackBanner, targetSrc, targetAlt);

    // Wire Copy Buttons
    document.getElementById('btn-copy-permanent').addEventListener('click', () => {
      copyText(permanentUrl, '已複製永久主連結（?id=dandan_01）');
    });
    document.getElementById('btn-copy-preview').addEventListener('click', () => {
      copyText(previewUrl, `已複製 ${curRev.revision_id} 預覽連結`);
    });

    // Wire Revision Axis Nodes
    root.querySelectorAll('.rev-node').forEach((btn) => {
      btn.addEventListener('click', () => {
        const revId = btn.dataset.revId;
        state.viewingCanonSheetId = null;
        state.diffAfterId = revId;
        engine.selectRevision(revId, false);
        renderAll();
        showToast(`已切換預覽 ${revId}（主連結 ?id=dandan_01 不變）`);
      });
    });

    // Wire Action Toolbar
    document.getElementById('btn-open-add-rev').addEventListener('click', openAddRevisionModal);
    document.getElementById('btn-rollback-v1').addEventListener('click', () => {
      state.viewingCanonSheetId = null;
      engine.rollbackToRevision('v1.0');
      state.diffAfterId = 'v1.0';
      renderAll();
      showToast('已一鍵回滾至 v1.0 官方基準版，主連結 ?id=dandan_01 維持不變');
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
      state.viewingCanonSheetId = null;
      const brokenUrl = 'https://invalid-asset-test.example/dandan-missing-404.jpg';
      engine.applyImageWithCanonFallback(portraitImg, fallbackBanner, brokenUrl, 'Broken URL Canon Fallback Test');
      showToast('已觸發失效網址測試，正自動降級至官方 Canon 基準圖');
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

    document.getElementById('btn-reset-local').addEventListener('click', () => {
      state.viewingCanonSheetId = null;
      engine.resetToFactory();
      state.diffBeforeId = 'v1.0';
      state.diffAfterId = engine.getCurrentRevision().revision_id;
      renderAll();
      showToast('已重置本機 localStorage，恢復官方出廠 CHARACTER_DATA');
    });

    // Wire Canon Sheet Thumbnails
    root.querySelectorAll('.canon-thumb').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.sheetId;
        state.viewingCanonSheetId = state.viewingCanonSheetId === sid ? null : sid;
        renderCharacterStudio();
      });
    });

    const exitCanonBtn = document.getElementById('btn-exit-canon-view');
    if (exitCanonBtn) {
      exitCanonBtn.addEventListener('click', () => {
        state.viewingCanonSheetId = null;
        renderCharacterStudio();
      });
    }

    // Wire Palette Swatch Copy
    root.querySelectorAll('.palette-swatch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hex = btn.dataset.copyHex;
        copyText(hex, `已複製官方色碼 ${hex}`);
      });
    });

    // Wire Expression Switcher
    root.querySelectorAll('.expr-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        engine.selectedExpressionId = btn.dataset.exprId;
        renderAll();
      });
    });

    // Wire Diff Selectors
    document.getElementById('diff-before-select').addEventListener('change', (e) => {
      state.diffBeforeId = e.target.value;
      renderCharacterStudio();
    });
    document.getElementById('diff-after-select').addEventListener('change', (e) => {
      state.diffAfterId = e.target.value;
      renderCharacterStudio();
    });
  }

  function renderOutfitSection() {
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

    document.getElementById('outfit-root').innerHTML = `
      <div class="pill-heading pill-heading--pine">${esc(t('outfit_card_title'))} · ${esc(curRev.revision_id)}</div>
      <div class="outfit-card">
        <div class="outfit-grid">
          <div class="outfit-chibi-col">
            <div style="width:96px;">
              ${window.DanDanChibi.renderFullChibi(dna, curRev, engine.selectedExpressionId)}
            </div>
            <span style="font-size:0.7rem;color:var(--accent-pine);font-weight:700;margin-top:4px;">銀灰髮鎖定 ${esc(dna.hair.color_hex)}</span>
          </div>
          <div style="min-width:0;">
            <h3 style="margin:0 0 8px;font-size:1rem;color:var(--ink-charcoal);">${esc(curRev.title)}</h3>
            <ul class="outfit-list">
              ${outfitItems.map((item) => `<li>${esc(item)}</li>`).join('')}
            </ul>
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
  }

  function renderTimelineSection() {
    const items = state.diary.timeline;
    document.getElementById('timeline-root').innerHTML = `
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
    const rm = state.diary.route_map;
    // Generous viewBox="0 0 580 286" with strictly separated coordinates for markers 1, Gate, 2, 3, 4 & labels
    document.getElementById('map-root').innerHTML = `
      <div class="pill-heading pill-heading--mist">${esc(t('map_title'))}</div>
      <div class="route-map-card">
        <div class="route-svg-wrap">
          <svg id="route-map-svg" viewBox="0 0 580 286" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="禾木至喀納斯路線圖">
            <!-- Soft background dot accent -->
            <rect width="580" height="286" rx="10" fill="#FCF9F2"/>

            <!-- Kanas River (West bank, clear of all stops) -->
            <path d="M 46 18 C 60 88, 34 176, 52 268" fill="none" stroke="#B7D0E1" stroke-width="24" stroke-linecap="round"/>
            <path d="M 46 18 C 60 88, 34 176, 52 268" fill="none" stroke="#5B7A94" stroke-width="2" stroke-dasharray="6 5" opacity="0.65"/>
            <text id="map-label-river" x="20" y="142" font-size="11.5" font-weight="600" fill="#39556C"
                  transform="rotate(-90 20 142)" text-anchor="middle">${esc(rm.river_label)}</text>

            <!-- Soft snow road highlight path (1 -> Gate -> 2 -> 3 -> 4) -->
            <path d="M 118 206 L 234 162 L 352 94" fill="none" stroke="#F3DF8B" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity="0.65"/>
            <path d="M 118 206 L 234 162 L 352 94 L 434 156 L 516 206"
                  fill="none" stroke="#C45B4D" stroke-width="2.4" stroke-dasharray="6 6" stroke-linecap="round" stroke-linejoin="round"/>

            <!-- Dedicated non-overlapping Road Label Pill placed cleanly below route -->
            <rect x="164" y="218" width="218" height="26" rx="13" fill="#F4EFE6" stroke="#E6DFD3" stroke-width="1.2"/>
            <text id="map-label-road" x="273" y="235" font-size="11.5" font-weight="700" fill="#5D554B" text-anchor="middle">${esc(rm.road_label)}</text>

            <!-- Stop 1: Hemu Old Village -->
            <g id="map-stop-1">
              <!-- Tiny wooden gate icon above marker 1 -->
              <path d="M 106 176 L 118 167 L 130 176 Z" fill="#C45B4D" stroke="#2C302E" stroke-width="1.4"/>
              <rect x="109" y="176" width="18" height="10" fill="#D8CEC2" stroke="#2C302E" stroke-width="1.4"/>
              <circle cx="118" cy="206" r="14" fill="#F3DF8B" stroke="#2C302E" stroke-width="2"/>
              <text x="118" y="211" font-size="13" font-weight="800" fill="#2C302E" text-anchor="middle">1</text>
              <text id="map-label-1" x="118" y="242" font-size="12.5" font-weight="700" fill="#2C302E" text-anchor="middle">禾木老村</text>
              <text x="118" y="258" font-size="10.5" fill="#6E736F" text-anchor="middle">08:15 出發</text>
            </g>

            <!-- Waypoint: Jiadengyu Gate -->
            <g id="map-stop-gate">
              <rect x="225" y="142" width="18" height="26" rx="2" fill="#D8B68A" stroke="#2C302E" stroke-width="1.7"/>
              <path d="M 221 144 Q 234 134 247 144" fill="none" stroke="#2C302E" stroke-width="2" stroke-linecap="round"/>
              <text id="map-label-gate" x="234" y="126" font-size="12.5" font-weight="700" fill="#2C302E" text-anchor="middle">賈登峪</text>
            </g>

            <!-- Stop 2: Kanas Lake (clear spacing above road & left of 3) -->
            <g id="map-stop-2">
              <!-- Pavilion icon cleanly above circle 2 -->
              <path d="M 336 60 Q 352 48 368 60 Z" fill="#C88D32" stroke="#2C302E" stroke-width="1.5"/>
              <path d="M 343 60 V 68 M 352 60 V 68 M 361 60 V 68" stroke="#2C302E" stroke-width="1.6"/>
              <text id="map-label-2" x="352" y="34" font-size="13" font-weight="800" fill="#2C302E" text-anchor="middle">喀納斯湖</text>
              <circle cx="352" cy="94" r="14" fill="#EBB4B0" stroke="#2C302E" stroke-width="2"/>
              <text x="352" y="99" font-size="13" font-weight="800" fill="#2C302E" text-anchor="middle">2</text>
            </g>

            <!-- Stop 3: Three Bays (cleanly spaced between 2 and 4) -->
            <g id="map-stop-3">
              <text id="map-label-3" x="434" y="130" font-size="12" font-weight="700" fill="#3A5F4B" text-anchor="middle">三灣雪景</text>
              <circle cx="434" cy="156" r="14" fill="#A9CBB7" stroke="#2C302E" stroke-width="2"/>
              <text x="434" y="161" font-size="13" font-weight="800" fill="#2C302E" text-anchor="middle">3</text>
            </g>

            <!-- Stop 4: Kanas Village (icon above, text cleanly below circle 4) -->
            <g id="map-stop-4">
              <!-- Red-roofed cabin icon cleanly separated above circle 4 -->
              <path d="M 500 172 L 516 158 L 532 172 Z" fill="#C45B4D" stroke="#2C302E" stroke-width="1.6"/>
              <rect x="504" y="172" width="24" height="12" fill="#FCF9F2" stroke="#2C302E" stroke-width="1.5"/>
              <circle cx="516" cy="206" r="14" fill="#EBB4B0" stroke="#2C302E" stroke-width="2"/>
              <text x="516" y="211" font-size="13" font-weight="800" fill="#2C302E" text-anchor="middle">4</text>
              <text id="map-label-4" x="516" y="242" font-size="12.5" font-weight="800" fill="#2C302E" text-anchor="middle">喀納斯村</text>
              <text x="516" y="258" font-size="10.5" fill="#6E736F" text-anchor="middle">地暖木屋</text>
            </g>
          </svg>
        </div>
        <p class="route-summary">${esc(rm.summary)}</p>
      </div>
    `;
  }

  function renderDiaryEntries() {
    const engine = state.engine;
    const dna = engine.data.immutable_dna;
    const curRev = engine.getCurrentRevision();
    const d = state.diary;

    const entriesHtml = d.entries
      .map((entry) => {
        const starsHtml = entry.stars
          ? `<div class="stars-row" aria-label="${entry.stars} out of 5 stars">
               <span>${'★'.repeat(entry.stars)}${'☆'.repeat(5 - entry.stars)}</span>
               <span class="stars-label">蛋蛋心水度</span>
             </div>`
          : '';

        const photoHtml = entry.photo
          ? `<div class="photo-polaroid">
               <span class="photo-tag">${esc(entry.photo.tag)}</span>
               <img src="${esc(entry.photo.src)}" alt="${esc(entry.photo.caption)}" />
               <p class="photo-caption">${esc(entry.photo.caption)}</p>
               <p class="photo-credit">Wikimedia Commons · <a href="${esc(entry.photo.source_url)}" target="_blank" rel="noopener noreferrer">${esc(entry.photo.credit)}</a></p>
             </div>`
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
            <h3 class="diary-title">${esc(entry.title)}</h3>
            ${starsHtml}
            <p class="diary-body">${esc(entry.body)}</p>
            <div class="speech-bubble-row">
              <div class="speech-bubble">${esc(entry.speech)}</div>
              <div class="mini-avatar-wrap">
                ${window.DanDanChibi.renderMiniAvatar(dna, curRev, entry.expression || 'happy')}
              </div>
            </div>
            ${photoHtml}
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
          <span style="font-size:0.74rem;color:var(--ink-muted);">淡薰衣草紫珊瑚絨睡衣 (#D9CCE8) · 鎖定銀灰鮑伯頭 (${esc(dna.hair.color_hex)})</span>
        </div>
      </article>
    `;

    const tomorrowHtml = `
      <div class="sticky-card" style="margin-top:16px;">
        <div class="pill-heading pill-heading--terracotta" style="background:rgba(196,91,77,0.14);border-color:rgba(196,91,77,0.34);color:var(--accent-terracotta);margin-bottom:8px;">
          ${esc(t('tomorrow_title'))}
        </div>
        <p style="margin:0 0 8px;font-size:0.84rem;font-weight:700;color:var(--accent-terracotta);">${esc(d.tomorrow_preview.warning)}</p>
        <ul>
          ${d.tomorrow_preview.items.map((item) => `<li>${esc(item)}</li>`).join('')}
        </ul>
        <p style="margin:10px 0 0;text-align:right;font-size:0.8rem;color:var(--ink-muted);">${esc(d.tomorrow_preview.signoff)}</p>
      </div>
    `;

    document.getElementById('diary-root').innerHTML = `
      <div class="section-eyebrow">DAY 5 · KANAS WINTER LOG</div>
      <h2 class="section-title">${esc(t('diary_title'))}</h2>
      <div class="diary-stack">${entriesHtml}</div>
      <div style="margin-top:16px;">${tipsHtml}</div>
      ${bonusHtml}
      ${reflectionHtml}
      ${bedtimeHtml}
      ${tomorrowHtml}
    `;
  }

  function renderFooter() {
    const m = state.diary.meta;
    const dna = state.engine.data.immutable_dna;
    document.getElementById('footer-root').innerHTML = `
      <div class="footer-sync-bar">
        <span class="status-badge status-badge--moss" id="footer-date-sync">${esc(t('footer_sync_label'))}：${esc(m.updated_date)}</span>
        <span class="status-badge status-badge--mist">資料實景查證：${esc(m.verified_date)}</span>
        <span class="status-badge status-badge--mustard">永久人物 ID：?id=${esc(dna.id)}</span>
      </div>
      <p style="margin:0;">
        蛋蛋ちゃん（${esc(dna.name_en)}）係用戶原創角色（${esc(dna.age)} 歲，高一新生，唔飲酒）；呢本係按真實資料設計嘅模擬自由行日記。
        實景底相經 Wikimedia Commons 核實 CC 授權（2026-12-20）：① Snowy Forest Road (38738265944).jpg（Tony Webster，CC BY 2.0）；
        ② Kanas Lake Winter.jpg（Pazakui，CC BY 4.0）；③ Mixed noodles with sautéed lamb and chili at Bayingolin Jinsite, Beijing (20210408172244).jpg（N509FZ，CC BY-SA 4.0）；
        ④ Winter in village Mga.jpg（Petr Savchenko，CC BY 3.0）；⑤ Yerevan, Lamb and mutton curry, Armenian cuisine, Armenia.jpg（Vyacheslav Argenberg，CC BY 4.0）。
        服裝參考：non-no web（2027 年 1・2 月合併號）。
      </p>
    `;
  }

  /* ---------- Modals ---------- */
  function openAddRevisionModal() {
    const engine = state.engine;
    const nextId = engine.suggestNextRevisionId();
    const cur = engine.getCurrentRevision();
    document.getElementById('input-rev-id').value = nextId;
    document.getElementById('input-rev-title').value = `${nextId} 後期光影與配件微調版`;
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

  function closeModals() {
    document.querySelectorAll('.modal-backdrop').forEach((el) => el.classList.remove('is-open'));
  }

  function bindGlobalModals() {
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', closeModals);
    });

    document.getElementById('btn-fill-broken-url').addEventListener('click', () => {
      document.getElementById('input-rev-url').value = 'https://invalid-asset-test.example/dandan-v21-broken.jpg';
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
      state.viewingCanonSheetId = null;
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
        state.viewingCanonSheetId = null;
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
  }

  function renderAll() {
    renderLanguageSwitcher();
    renderHeader();
    renderCharacterStudio();
    renderOutfitSection();
    renderTimelineSection();
    renderRouteMapSection();
    renderDiaryEntries();
    renderFooter();
  }

  async function init() {
    try {
      const [charData, diaryData] = await Promise.all([
        window.DanDanEngine.loadJsonResource('./data/character-data.json', 'CHARACTER_DATA'),
        window.DanDanEngine.loadJsonResource('./data/diary-day5.json', 'DIARY_DATA')
      ]);

      state.diary = diaryData;
      state.engine = new window.DanDanEngine.CharacterEvolutionEngine(charData);
      state.diffAfterId = state.engine.getCurrentRevision().revision_id;

      // Expose clean read/test handle on window for automation & console inspection
      window.__DANDAN_APP__ = {
        get engine() { return state.engine; },
        get data() { return state.engine.data; },
        renderAll
      };

      bindGlobalModals();
      renderAll();
    } catch (err) {
      document.getElementById('header-root').innerHTML = `
        <div class="disclaimer-box" style="color:var(--accent-terracotta);">
          載入 JSON 資料失敗：${esc(err.message)}。請以 HTTP 伺服器開啟或使用單檔預覽版。
        </div>
      `;
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
