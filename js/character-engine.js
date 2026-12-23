/**
 * character-engine.js
 * Manages Immutable Permanent Character ID (?id=dandan_01),
 * optional revision preview (?id=dandan_01&rev=v2.0),
 * DATA/UI decoupling, localStorage persistence, Before/After diffs,
 * 1-click rollback, JSON import/export, and broken-image Canon fallback.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'dandan_techo_char_state_v1';
  const LOCKED_CANON_HAIR = '#C2C2C6';
  const LOCKED_CANON_EYE = '#6E5A4E';
  const LOCKED_CHARACTER_ID = 'dandan_01';

  // Emergency inline SVG fallback if even local asset fails (zero broken icon ever)
  const EMERGENCY_SVG_FALLBACK =
    'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 480">
        <rect width="360" height="480" fill="#F4EFE6"/>
        <rect x="20" y="20" width="320" height="440" rx="16" fill="#FCF9F2" stroke="#E6DFD3" stroke-width="2"/>
        <circle cx="180" cy="175" r="56" fill="#C2C2C6" stroke="#2C302E" stroke-width="3"/>
        <circle cx="180" cy="182" r="42" fill="#F1D2C2" stroke="#2C302E" stroke-width="2.5"/>
        <circle cx="165" cy="180" r="6" fill="#6E5A4E"/>
        <circle cx="195" cy="180" r="6" fill="#6E5A4E"/>
        <circle cx="196" cy="194" r="2" fill="#5A453D"/>
        <text x="180" y="295" text-anchor="middle" font-size="20" font-weight="700" fill="#2C302E">DanDan (dandan_01)</text>
        <text x="180" y="325" text-anchor="middle" font-size="14" fill="#3A5F4B">Canon Baseline Fallback · #C2C2C6</text>
      </svg>`
    );

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /**
   * Enforces Canon DNA Redlines so imported or custom edits can never drift
   * DanDan's permanent ID, age/no-alcohol rule, silver-gray hair, or warm gray-brown eyes.
   */
  function enforceCanonGuardrails(data, baselineData) {
    const warnings = [];
    const safe = deepClone(data);
    const baseDna = baselineData.immutable_dna;

    if (safe.character_id !== LOCKED_CHARACTER_ID) {
      warnings.push(`角色主 ID 已鎖定為 ${LOCKED_CHARACTER_ID}，不可改動永久連結身份。`);
      safe.character_id = LOCKED_CHARACTER_ID;
    }
    safe.permanent_link_param = `?id=${LOCKED_CHARACTER_ID}`;

    if (!safe.immutable_dna) {
      safe.immutable_dna = deepClone(baseDna);
    }
    if (!safe.immutable_dna.hair || safe.immutable_dna.hair.color_hex?.toUpperCase() !== LOCKED_CANON_HAIR) {
      warnings.push(`髮色已自動鎖回官方銀灰 ${LOCKED_CANON_HAIR}（防走樣紅線）。`);
      safe.immutable_dna.hair = deepClone(baseDna.hair);
    }
    if (!safe.immutable_dna.eyes || safe.immutable_dna.eyes.color_hex?.toUpperCase() !== LOCKED_CANON_EYE) {
      warnings.push(`眼神色調已自動鎖回官方暖灰棕 ${LOCKED_CANON_EYE}。`);
      safe.immutable_dna.eyes = deepClone(baseDna.eyes);
    }
    if (safe.immutable_dna.age !== 15) {
      warnings.push('年齡與高一唔飲酒設定已鎖定（15 歲）。');
      safe.immutable_dna.age = 15;
      safe.immutable_dna.alcohol_policy = baseDna.alcohol_policy;
    }
    if (!safe.immutable_dna.canon_fallback_image) {
      safe.immutable_dna.canon_fallback_image = baseDna.canon_fallback_image;
    }
    if (!Array.isArray(safe.immutable_dna.canon_reference_sheets) || safe.immutable_dna.canon_reference_sheets.length === 0) {
      safe.immutable_dna.canon_reference_sheets = deepClone(baseDna.canon_reference_sheets);
    }
    if (!Array.isArray(safe.immutable_dna.expressions_canon) || safe.immutable_dna.expressions_canon.length === 0) {
      safe.immutable_dna.expressions_canon = deepClone(baseDna.expressions_canon);
    }
    if (!Array.isArray(safe.color_palette) || safe.color_palette.length < 5) {
      safe.color_palette = deepClone(baselineData.color_palette);
    }
    if (!Array.isArray(safe.revisions) || safe.revisions.length === 0) {
      safe.revisions = deepClone(baselineData.revisions);
    }
    const validActive = safe.revisions.some((r) => r.revision_id === safe.active_revision_id);
    if (!validActive) {
      safe.active_revision_id = safe.revisions[0].revision_id;
    }
    return { data: safe, warnings };
  }

  async function loadJsonResource(url, inlineScriptId) {
    const inlineEl = document.getElementById(inlineScriptId);
    const hasHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
    if (hasHttp) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (res.ok) {
          return await res.json();
        }
      } catch (_err) {
        // Fall through to embedded JSON script
      }
    }
    if (inlineEl && inlineEl.textContent.trim()) {
      return JSON.parse(inlineEl.textContent);
    }
    throw new Error(`Unable to load JSON data from ${url} or #${inlineScriptId}`);
  }

  class CharacterEvolutionEngine {
    constructor(baselineData) {
      this.baselineData = deepClone(baselineData);
      this.data = deepClone(baselineData);
      this.previewRevisionId = null;
      this.selectedExpressionId = 'happy';
      this.hasLocalOverride = false;
      this.loadFromLocalStorage();
      this.syncFromUrlQuery();
    }

    loadFromLocalStorage() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.revisions)) {
          const guarded = enforceCanonGuardrails(parsed, this.baselineData);
          this.data = guarded.data;
          this.hasLocalOverride = true;
        }
      } catch (_err) {
        // Ignore malformed storage
      }
    }

    saveToLocalStorage() {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
        this.hasLocalOverride = true;
      } catch (_err) {
        // Storage unavailable (private mode or quota)
      }
    }

    resetToFactory() {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (_err) {
        // Ignore
      }
      this.data = deepClone(this.baselineData);
      this.previewRevisionId = null;
      this.hasLocalOverride = false;
      this.updateBrowserUrl(false);
    }

    getBaseCleanUrl() {
      if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        return `${window.location.origin}${window.location.pathname}`;
      }
      return './index.html';
    }

    /**
     * IMMUTABLE PERMANENT LINK: Always ?id=dandan_01 regardless of version upgrades or v2.1 additions.
     */
    getPermanentUrl() {
      return `${this.getBaseCleanUrl()}?id=${this.data.character_id}`;
    }

    /**
     * Optional version preview link: ?id=dandan_01&rev=v2.0
     */
    getRevisionPreviewUrl(revId) {
      const target = revId || this.getCurrentRevision().revision_id;
      return `${this.getBaseCleanUrl()}?id=${this.data.character_id}&rev=${encodeURIComponent(target)}`;
    }

    syncFromUrlQuery() {
      const params = new URLSearchParams(window.location.search);
      const revParam = params.get('rev');
      if (revParam && this.findRevision(revParam)) {
        this.previewRevisionId = revParam;
      } else {
        this.previewRevisionId = null;
      }
      // Normalize missing ?id=dandan_01 in URL bar without reloading
      if (params.get('id') !== this.data.character_id) {
        this.updateBrowserUrl(Boolean(this.previewRevisionId));
      }
    }

    updateBrowserUrl(includeRevParam) {
      try {
        const params = new URLSearchParams(window.location.search);
        params.set('id', this.data.character_id);
        if (includeRevParam && this.previewRevisionId) {
          params.set('rev', this.previewRevisionId);
        } else {
          params.delete('rev');
        }
        const nextUrl = `?${params.toString()}${window.location.hash || ''}`;
        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', nextUrl);
        }
      } catch (_err) {
        // Sandboxed srcdoc / file:// restrictions safely ignored
      }
    }

    findRevision(revId) {
      return this.data.revisions.find((r) => r.revision_id === revId) || null;
    }

    getCurrentRevision() {
      const targetId = this.previewRevisionId || this.data.active_revision_id;
      return this.findRevision(targetId) || this.data.revisions[0];
    }

    selectRevision(revId, setAsActive) {
      if (!this.findRevision(revId)) return false;
      if (setAsActive) {
        this.data.active_revision_id = revId;
        this.previewRevisionId = null;
        this.saveToLocalStorage();
        // Keep main URL clean as ?id=dandan_01!
        this.updateBrowserUrl(false);
      } else {
        this.previewRevisionId = revId;
        this.updateBrowserUrl(revId !== this.data.active_revision_id);
      }
      return true;
    }

    rollbackToRevision(revId) {
      const target = this.findRevision(revId);
      if (!target) return false;
      this.data.active_revision_id = target.revision_id;
      this.previewRevisionId = null;
      this.saveToLocalStorage();
      // Permanent link ?id=dandan_01 never changes!
      this.updateBrowserUrl(false);
      return true;
    }

    suggestNextRevisionId() {
      const nums = this.data.revisions.map((r) => {
        const m = String(r.revision_id).match(/^v(\d+)\.(\d+)$/i);
        return m ? { major: Number(m[1]), minor: Number(m[2]) } : null;
      }).filter(Boolean);
      if (!nums.length) return 'v2.1';
      const max = nums.reduce((acc, cur) =>
        cur.major > acc.major || (cur.major === acc.major && cur.minor > acc.minor) ? cur : acc
      );
      return `v${max.major}.${max.minor + 1}`;
    }

    addRevision(payload) {
      const revId = (payload.revision_id || this.suggestNextRevisionId()).trim();
      const stageNum = Number(payload.stage) || this.data.revisions.length + 1;
      const latest = this.data.revisions[this.data.revisions.length - 1];
      const newRev = {
        revision_id: revId,
        stage: stageNum,
        stage_label: payload.stage_label || `Stage ${stageNum} · 漸進精修版`,
        title: payload.title || `${revId} 後期細節美化版`,
        release_date: payload.release_date || new Date().toISOString().slice(0, 10),
        status: 'custom_evolution',
        is_builtin: false,
        summary: payload.summary || '基於官方 Canon DNA 持續細化光影、材質與手帳配件，主連結 ?id=dandan_01 維持不變。',
        portrait_url: (payload.portrait_url || '').trim(),
        portrait_caption: payload.portrait_caption || `${revId} 自訂精修預覽（若網址失效自動降級官方 Canon 基準圖）`,
        outfit: {
          outerwear: payload.outerwear || latest.outfit.outerwear,
          top: payload.top || latest.outfit.top,
          bottom: payload.bottom || latest.outfit.bottom,
          footwear: payload.footwear || latest.outfit.footwear,
          accessories: payload.accessories || latest.outfit.accessories,
          sleepwear: payload.sleepwear || latest.outfit.sleepwear
        },
        rendering_craft: {
          lighting: payload.lighting || latest.rendering_craft.lighting,
          fabric_detail: payload.fabric_detail || latest.rendering_craft.fabric_detail,
          chibi_hair_sync: `鎖定官方銀灰 ${LOCKED_CANON_HAIR}（零走樣）`,
          techo_props: payload.techo_props || latest.rendering_craft.techo_props
        },
        stage_palette: deepClone(latest.stage_palette || this.data.color_palette.slice(0, 4).map((p) => ({ label: p.name, hex: p.hex }))),
        chibi_theme: deepClone(latest.chibi_theme || {
          outfit_type: 'xinjiang_refined',
          outer_color: '#F3DF8B',
          inner_color: '#FAF6EE',
          trim_color: '#3A5F4B',
          bottom_color: '#3B3E44',
          shoe_color: '#323438',
          hat_color: '#4A4D52',
          scarf_color: '#4A4D52',
          has_beanie: false,
          has_scarf: true,
          has_racket: false,
          has_techo: true,
          pajama_color: '#D9CCE8',
          lighting_tier: 3
        }),
        changelog: [
          payload.summary || `新增漸進改進版 ${revId}`,
          '永久主連結 ?id=dandan_01 保持不變',
          `繼承鎖定銀灰鮑伯頭 (${LOCKED_CANON_HAIR}) 與暖灰棕眼神 (${LOCKED_CANON_EYE})`
        ]
      };

      const existingIdx = this.data.revisions.findIndex((r) => r.revision_id === revId);
      if (existingIdx >= 0) {
        this.data.revisions[existingIdx] = newRev;
      } else {
        this.data.revisions.push(newRev);
      }

      this.data.active_revision_id = revId;
      this.previewRevisionId = null;
      this.saveToLocalStorage();
      // Keep main permanent URL ?id=dandan_01 untouched!
      this.updateBrowserUrl(false);
      return newRev;
    }

    exportJsonString() {
      return JSON.stringify(this.data, null, 2);
    }

    importJsonString(rawText) {
      const parsed = JSON.parse(rawText);
      const guarded = enforceCanonGuardrails(parsed, this.baselineData);
      this.data = guarded.data;
      this.previewRevisionId = null;
      this.saveToLocalStorage();
      this.updateBrowserUrl(false);
      return guarded;
    }

    computeRevisionDiff(baseId, targetId) {
      const baseRev = this.findRevision(baseId) || this.data.revisions[0];
      const targetRev = this.findRevision(targetId) || this.getCurrentRevision();
      const fields = [
        { key: 'outerwear', label: '外套 / Outerwear', get: (r) => r.outfit?.outerwear || '—' },
        { key: 'top', label: '上衣 / Top', get: (r) => r.outfit?.top || '—' },
        { key: 'bottom', label: '下身 / Bottom', get: (r) => r.outfit?.bottom || '—' },
        { key: 'footwear', label: '鞋襪 / Footwear', get: (r) => r.outfit?.footwear || '—' },
        { key: 'accessories', label: '配件 / Accessories', get: (r) => r.outfit?.accessories || '—' },
        { key: 'sleepwear', label: '睡衣 / Sleepwear', get: (r) => r.outfit?.sleepwear || '—' },
        { key: 'lighting', label: '光影質感 / Lighting', get: (r) => r.rendering_craft?.lighting || '—' },
        { key: 'fabric_detail', label: '布料細節 / Fabric', get: (r) => r.rendering_craft?.fabric_detail || '—' },
        { key: 'chibi_hair_sync', label: 'Q 版髮色同步', get: (r) => r.rendering_craft?.chibi_hair_sync || '—' }
      ];

      return {
        baseRev,
        targetRev,
        rows: fields.map((f) => {
          const beforeVal = f.get(baseRev);
          const afterVal = f.get(targetRev);
          return {
            key: f.key,
            label: f.label,
            before: beforeVal,
            after: afterVal,
            changed: beforeVal !== afterVal
          };
        })
      };
    }

    /**
     * Loads a revision image URL safely; if URL is empty or fails to load,
     * falls back cleanly to official Canon baseline image (dandan-ep01-outfit-sheet.jpg)
     * with zero broken icon and shows the fallback alert banner.
     */
    applyImageWithCanonFallback(imgEl, bannerEl, requestedUrl, altText) {
      const canonFallback = this.data.immutable_dna.canon_fallback_image;
      imgEl.alt = altText || 'DanDan Character Portrait';
      imgEl.dataset.fallbackActive = 'false';
      if (bannerEl) bannerEl.classList.remove('is-visible');

      const activateFallback = (reasonText) => {
        if (imgEl.dataset.fallbackStage === 'emergency') return;
        if (imgEl.dataset.fallbackStage === 'canon') {
          imgEl.dataset.fallbackStage = 'emergency';
          imgEl.src = EMERGENCY_SVG_FALLBACK;
        } else {
          imgEl.dataset.fallbackStage = 'canon';
          imgEl.src = canonFallback;
        }
        imgEl.dataset.fallbackActive = 'true';
        if (imgEl.parentElement && imgEl.parentElement.classList.contains('portrait-frame')) {
          imgEl.parentElement.classList.add('portrait-frame--sheet');
        }
        if (bannerEl) {
          bannerEl.textContent = reasonText ||
            '自訂圖片網址失效或未能載入，已自動降級顯示官方 Canon 基準圖（Ep01 設定全圖），主連結 ?id=dandan_01 不受影響。';
          bannerEl.classList.add('is-visible');
        }
      };

      imgEl.onerror = () => {
        activateFallback(
          `圖片網址（${requestedUrl || '空白'}）載入失敗，已自動回退官方 Canon 基準圖（35909 Ep01 設定全圖），無破圖且主連結 ?id=dandan_01 不變。`
        );
      };

      imgEl.onload = () => {
        if (imgEl.naturalWidth === 0) {
          activateFallback('圖片尺寸異常，已自動回退官方 Canon 基準圖。');
        }
      };

      imgEl.dataset.fallbackStage = 'primary';
      if (!requestedUrl || !String(requestedUrl).trim()) {
        activateFallback('此版本未提供圖片網址，已自動顯示官方 Canon 基準圖（35909 Ep01 設定全圖）。');
      } else {
        imgEl.src = requestedUrl;
      }
    }
  }

  global.DanDanEngine = {
    STORAGE_KEY,
    LOCKED_CANON_HAIR,
    LOCKED_CANON_EYE,
    LOCKED_CHARACTER_ID,
    loadJsonResource,
    CharacterEvolutionEngine
  };
})(window);
