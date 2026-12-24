/**
 * chibi-renderer.js
 * Pure data-driven SVG Q-version illustrator for DanDan (dandan_01).
 * STRICT CANON LOCK: Always reads hair hex (#C2C2C6), eye hex (#6E5A4E),
 * and left-cheek beauty mark directly from CHARACTER_DATA.immutable_dna.
 * Supports indoorMode (coat/beanie OFF to showcase cozy cable-knit turtleneck!)
 * and Day 6 burqin_parka outfit with caramel plaid scarf.
 */
(function (global) {
  'use strict';

  function getFaceFeatures(expressionId, eyeColor) {
    const eye = eyeColor || '#6E5A4E';
    switch (expressionId) {
      case 'nervous':
        return {
          eyes: `
            <circle cx="42" cy="48" r="3.4" fill="${eye}"/>
            <circle cx="58" cy="48" r="3.4" fill="${eye}"/>
            <circle cx="43.1" cy="46.8" r="1.1" fill="#FFF"/>
            <circle cx="59.1" cy="46.8" r="1.1" fill="#FFF"/>
            <path d="M37 42 Q42 40 46 42.5" stroke="#5A524D" stroke-width="1.3" fill="none" stroke-linecap="round"/>
            <path d="M54 42.5 Q58 40 63 42" stroke="#5A524D" stroke-width="1.3" fill="none" stroke-linecap="round"/>
          `,
          mouth: `<path d="M46 56 Q50 54.3 54 56" stroke="#8C5349" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
          blushOpacity: '0.28',
          fx: `<path d="M75 30 Q77 34 75 37" stroke="#5B7A94" stroke-width="1.4" fill="none" stroke-linecap="round"/>`
        };
      case 'curious':
        return {
          eyes: `
            <circle cx="43" cy="47.5" r="3.6" fill="${eye}"/>
            <circle cx="59" cy="47.5" r="3.6" fill="${eye}"/>
            <circle cx="44.2" cy="46.2" r="1.2" fill="#FFF"/>
            <circle cx="60.2" cy="46.2" r="1.2" fill="#FFF"/>
          `,
          mouth: `<ellipse cx="50.5" cy="56" rx="2.2" ry="1.8" fill="#B56559"/>`,
          blushOpacity: '0.24',
          fx: `<path d="M74 26 L78 22 M76 31 L81 30" stroke="#C88D32" stroke-width="1.5" stroke-linecap="round"/>`
        };
      case 'shocked':
        return {
          eyes: `
            <circle cx="42" cy="47.5" r="4.1" fill="#FFF" stroke="${eye}" stroke-width="1.4"/>
            <circle cx="58" cy="47.5" r="4.1" fill="#FFF" stroke="${eye}" stroke-width="1.4"/>
            <circle cx="42" cy="47.5" r="2.2" fill="${eye}"/>
            <circle cx="58" cy="47.5" r="2.2" fill="${eye}"/>
            <circle cx="43" cy="46.3" r="0.9" fill="#FFF"/>
            <circle cx="59" cy="46.3" r="0.9" fill="#FFF"/>
          `,
          mouth: `<ellipse cx="50" cy="56.5" rx="3.4" ry="4.2" fill="#9E4840"/>`,
          blushOpacity: '0.2',
          fx: `<text x="73" y="31" font-size="11" font-weight="800" fill="#C45B4D">!!</text>`
        };
      case 'embarrassed':
        return {
          eyes: `
            <path d="M38.5 48 Q42 45 45.5 48" stroke="${eye}" stroke-width="2" fill="none" stroke-linecap="round"/>
            <path d="M54.5 48 Q58 45 61.5 48" stroke="${eye}" stroke-width="2" fill="none" stroke-linecap="round"/>
          `,
          mouth: `<path d="M46.5 55.5 Q50 57.5 53.5 55.5" stroke="#8C5349" stroke-width="1.5" fill="none" stroke-linecap="round"/>`,
          blushOpacity: '0.68',
          fx: `<circle cx="76" cy="30" r="2" fill="#5B7A94" opacity="0.7"/>`
        };
      case 'determined':
        return {
          eyes: `
            <circle cx="42" cy="48" r="3.5" fill="${eye}"/>
            <circle cx="58" cy="48" r="3.5" fill="${eye}"/>
            <circle cx="43.2" cy="46.8" r="1.2" fill="#FFF"/>
            <circle cx="59.2" cy="46.8" r="1.2" fill="#FFF"/>
            <path d="M37 42.5 L46 44.8" stroke="#4A423E" stroke-width="1.7" stroke-linecap="round"/>
            <path d="M63 42.5 L54 44.8" stroke="#4A423E" stroke-width="1.7" stroke-linecap="round"/>
          `,
          mouth: `<path d="M46.5 56 Q50 55 53.5 56" stroke="#8C5349" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
          blushOpacity: '0.26',
          fx: `<path d="M75 33 Q78 26 81 33 Q78 31 75 33 Z" fill="#C45B4D"/>`
        };
      case 'happy':
      default:
        return {
          eyes: `
            <path d="M38.5 47.5 Q42 43.8 45.5 47.5" stroke="${eye}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
            <path d="M54.5 47.5 Q58 43.8 61.5 47.5" stroke="${eye}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          `,
          mouth: `<path d="M45 54.5 Q50 60 55 54.5 Z" fill="#D4746A" stroke="#8C5349" stroke-width="1.2"/>`,
          blushOpacity: '0.4',
          fx: `<path d="M74 26 L76 22 L78 26 L82 28 L78 30 L76 34 L74 30 L70 28 Z" fill="#C88D32" opacity="0.85"/>`
        };
    }
  }

  function renderSilverBobHair(hairColor, hasBeanie, beanieColor, lightingTier) {
    const h = hairColor || '#C2C2C6';
    const highlight = lightingTier >= 3 ? '#EAECEF' : '#DCDCE0';
    const beanieSvg = hasBeanie
      ? `
        <path d="M27 36 C27 16, 73 16, 73 36 Z" fill="${beanieColor || '#4A4D52'}" stroke="#2C302E" stroke-width="1.8"/>
        <rect x="25" y="31" width="50" height="8" rx="4" fill="${beanieColor || '#4A4D52'}" stroke="#2C302E" stroke-width="1.8"/>
        <path d="M34 32 V38 M42 32 V38 M50 32 V38 M58 32 V38 M66 32 V38" stroke="rgba(44,48,46,0.2)" stroke-width="1.2"/>
      `
      : '';

    return `
      <!-- Locked Canon Silver-Gray Wavy Bob (#C2C2C6) -->
      <path d="M25 46 C22 25, 36 17, 50 17 C64 17, 78 25, 75 46 C78 56, 74 64, 67 65 C65 61, 63 59, 62 56 L38 56 C37 59, 35 61, 33 65 C26 64, 22 56, 25 46 Z"
            fill="${h}" stroke="#2C302E" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M31 37 Q38 29 48 31 M54 31 Q63 30 69 38" stroke="${highlight}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.78"/>
      <path d="M32 39 Q39 33 45 41 Q50 34 55 41 Q61 33 68 39" fill="${h}" stroke="#2C302E" stroke-width="1.4" stroke-linecap="round"/>
      ${beanieSvg}
    `;
  }

  function renderFullChibi(dna, revision, expressionId, options) {
    const opts = options || {};
    const indoorMode = Boolean(opts.indoorMode);
    const hairColor = dna?.hair?.color_hex || '#C2C2C6';
    const eyeColor = dna?.eyes?.color_hex || '#6E5A4E';
    const skinColor = '#F1D2C2';
    const theme = revision?.chibi_theme || {};
    const expr = getFaceFeatures(expressionId || 'happy', eyeColor);
    const outfitType = theme.outfit_type || 'xinjiang_winter';

    let bodySvg = '';
    if (outfitType === 'tennis_ep01') {
      bodySvg = `
        <ellipse cx="78" cy="95" rx="9" ry="13" fill="none" stroke="#1E2A3A" stroke-width="2"/>
        <path d="M73 89 L83 101 M73 101 L83 89" stroke="#C45B4D" stroke-width="0.9" opacity="0.6"/>
        <rect x="76.5" y="108" width="3" height="14" rx="1.5" fill="#D8CEC2" stroke="#2C302E" stroke-width="1.2"/>
        <path d="M33 69 L24 85 L32 89 L35 81 L35 103 L65 103 L65 81 L68 89 L76 85 L67 69 Z"
              fill="${theme.outer_color || '#F5F5F7'}" stroke="#2C302E" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M24 85 L32 89 M68 89 L76 85" stroke="${theme.trim_color || '#1E2A3A'}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M41 69 Q50 75 59 69" fill="none" stroke="${theme.trim_color || '#1E2A3A'}" stroke-width="2.2"/>
        <circle cx="57" cy="80" r="2.6" fill="none" stroke="#1E2A3A" stroke-width="1.1"/>
        <path d="M36 103 H64 L66 118 H53 L50 112 L47 118 H34 Z"
              fill="${theme.bottom_color || '#1E2A3A'}" stroke="#2C302E" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M35 117 H47 M53 117 H65" stroke="#F5F5F7" stroke-width="1.5"/>
        <rect x="38" y="118" width="7" height="16" rx="3" fill="${skinColor}" stroke="#2C302E" stroke-width="1.4"/>
        <rect x="55" y="118" width="7" height="16" rx="3" fill="${skinColor}" stroke="#2C302E" stroke-width="1.4"/>
        <rect x="38" y="128" width="7" height="8" fill="#F5F5F7" stroke="#2C302E" stroke-width="1.2"/>
        <rect x="55" y="128" width="7" height="8" fill="#F5F5F7" stroke="#2C302E" stroke-width="1.2"/>
        <rect x="35" y="135" width="12" height="7" rx="3.5" fill="${theme.shoe_color || '#D8CEC2'}" stroke="#2C302E" stroke-width="1.6"/>
        <rect x="53" y="135" width="12" height="7" rx="3.5" fill="${theme.shoe_color || '#D8CEC2'}" stroke="#2C302E" stroke-width="1.6"/>
      `;
    } else if (indoorMode) {
      // Cozy Indoor Mode: Outer coat & beanie OFF, showing cable-knit turtleneck + warm teacup/techo
      const knit = theme.inner_color || '#FAF6EE';
      const pants = theme.bottom_color || '#3B3E44';
      const boots = theme.shoe_color || '#323438';
      bodySvg = `
        <path d="M36 105 H64 L66 135 H53 L50 116 L47 135 H34 Z"
              fill="${pants}" stroke="#2C302E" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="34" y="133" width="13" height="8" rx="4" fill="${boots}" stroke="#2C302E" stroke-width="1.5"/>
        <rect x="53" y="133" width="13" height="8" rx="4" fill="${boots}" stroke="#2C302E" stroke-width="1.5"/>
        <!-- Cozy Chunky Cable-Knit Turtleneck Sweater -->
        <path d="M32 68 L23 96 L31 99 L35 84 L35 106 H65 L65 84 L69 99 L77 96 L68 68 Z"
              fill="${knit}" stroke="#2C302E" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="42" y="63" width="16" height="8" rx="3" fill="${knit}" stroke="#2C302E" stroke-width="1.5"/>
        <path d="M43 74 V103 M50 74 V103 M57 74 V103" stroke="rgba(110,115,111,0.3)" stroke-width="1.4" stroke-dasharray="3 2"/>
        <circle cx="27" cy="99" r="3.6" fill="${skinColor}" stroke="#2C302E" stroke-width="1.4"/>
        <circle cx="73" cy="99" r="3.6" fill="${skinColor}" stroke="#2C302E" stroke-width="1.4"/>
        <!-- Warm Techo Notebook -->
        <rect x="64" y="88" width="17" height="21" rx="2.5" fill="#FCF9F2" stroke="#3A5F4B" stroke-width="1.6"/>
        <path d="M68 94 H77 M68 98 H77 M68 102 H75" stroke="#C88D32" stroke-width="1.2" stroke-linecap="round"/>
      `;
    } else if (outfitType === 'burqin_parka') {
      // Stage 4 Day 6: Soft Oat-Beige Faux-Fur-Hooded Mid-Length Parka + Caramel Plaid Scarf + Caramel Boots
      const parka = theme.outer_color || '#E8D9C5';
      const knit = theme.inner_color || '#F5F0E6';
      const pants = theme.bottom_color || '#463E3A';
      const scarf = theme.scarf_color || '#B57B4C';
      const boots = theme.shoe_color || '#8E6242';
      bodySvg = `
        <path d="M36 112 H64 L66 135 H53 L50 119 L47 135 H34 Z"
              fill="${pants}" stroke="#2C302E" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- Caramel Shearling Snow Boots -->
        <rect x="33" y="132" width="14" height="10" rx="3.5" fill="${boots}" stroke="#2C302E" stroke-width="1.6"/>
        <rect x="53" y="132" width="14" height="10" rx="3.5" fill="${boots}" stroke="#2C302E" stroke-width="1.6"/>
        <path d="M34 133 H46 M54 133 H66" stroke="#F5F0E6" stroke-width="2.4" stroke-linecap="round"/>
        <!-- Fluffy Faux-Fur Hood Trim -->
        <ellipse cx="50" cy="69" rx="23" ry="8" fill="#D9C8B2" stroke="#2C302E" stroke-width="1.6"/>
        <!-- Mid-Length Oat-Beige Parka Coat -->
        <path d="M30 68 C25 71, 22 83, 24 101 L33 101 L34 85 L32 115 H68 L66 85 L67 101 L76 101 C78 83, 75 71, 70 68 Z"
              fill="${parka}" stroke="#2C302E" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- Parka Flap Pockets & Zipper -->
        <rect x="35" y="96" width="8" height="10" rx="2" fill="rgba(44,48,46,0.06)" stroke="#2C302E" stroke-width="1.2"/>
        <rect x="57" y="96" width="8" height="10" rx="2" fill="rgba(44,48,46,0.06)" stroke="#2C302E" stroke-width="1.2"/>
        <rect x="44" y="68" width="12" height="45" rx="2" fill="${knit}" stroke="#2C302E" stroke-width="1.2"/>
        <!-- Knit Mittens -->
        <circle cx="28" cy="102" r="4.2" fill="#DDD3C4" stroke="#2C302E" stroke-width="1.5"/>
        <circle cx="72" cy="102" r="4.2" fill="#DDD3C4" stroke="#2C302E" stroke-width="1.5"/>
        <!-- Caramel Plaid Scarf -->
        <rect x="36" y="64" width="28" height="8" rx="4" fill="${scarf}" stroke="#2C302E" stroke-width="1.6"/>
        <rect x="51" y="70" width="8" height="20" rx="2.5" fill="${scarf}" stroke="#2C302E" stroke-width="1.5"/>
        <path d="M40 65 V71 M48 65 V71 M56 65 V71 M55 71 V89 M52 76 H58 M52 83 H58" stroke="#FCF9F2" stroke-width="1" opacity="0.72"/>
        <!-- Tiny Vintage Camera -->
        <rect x="44" y="88" width="12" height="8.5" rx="2" fill="#2C302E"/>
        <circle cx="50" cy="92.2" r="2.6" fill="#C2C2C6" stroke="#FCF9F2" stroke-width="0.9"/>
      `;
    } else {
      const puffer = theme.outer_color || '#F3DF8B';
      const knit = theme.inner_color || '#FAF6EE';
      const pants = theme.bottom_color || '#3B3E44';
      const scarf = theme.scarf_color || '#4A4D52';
      const boots = theme.shoe_color || '#323438';
      const techoBook = theme.has_techo
        ? `
          <rect x="64" y="88" width="17" height="21" rx="2.5" fill="#FCF9F2" stroke="#3A5F4B" stroke-width="1.6"/>
          <path d="M68 94 H77 M68 98 H77 M68 102 H75" stroke="#C88D32" stroke-width="1.2" stroke-linecap="round"/>
          <line x1="75" y1="84" x2="83" y2="95" stroke="#C88D32" stroke-width="2" stroke-linecap="round"/>
        `
        : '';

      bodySvg = `
        <path d="M36 105 H64 L66 135 H53 L50 116 L47 135 H34 Z"
              fill="${pants}" stroke="#2C302E" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="33" y="133" width="14" height="9" rx="3.5" fill="${boots}" stroke="#2C302E" stroke-width="1.6"/>
        <rect x="53" y="133" width="14" height="9" rx="3.5" fill="${boots}" stroke="#2C302E" stroke-width="1.6"/>
        <path d="M34 134 H46 M54 134 H66" stroke="#8F9499" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M31 68 C26 70, 23 80, 24 98 L33 99 L34 83 L34 107 H66 L66 83 L67 99 L76 98 C77 80, 74 70, 69 68 Z"
              fill="${puffer}" stroke="#2C302E" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M35 81 H65 M35 94 H65" stroke="rgba(44,48,46,0.22)" stroke-width="1.2"/>
        <rect x="43" y="67" width="14" height="39" rx="3" fill="${knit}" stroke="#2C302E" stroke-width="1.3"/>
        <path d="M47 73 V103 M53 73 V103" stroke="rgba(110,115,111,0.24)" stroke-width="1.1" stroke-dasharray="2 2"/>
        <circle cx="28.5" cy="100" r="4.2" fill="${scarf}" stroke="#2C302E" stroke-width="1.5"/>
        <circle cx="71.5" cy="100" r="4.2" fill="${scarf}" stroke="#2C302E" stroke-width="1.5"/>
        ${theme.has_scarf !== false ? `
          <rect x="36" y="64" width="28" height="8" rx="4" fill="${scarf}" stroke="#2C302E" stroke-width="1.6"/>
          <rect x="52" y="70" width="7" height="17" rx="2.5" fill="${scarf}" stroke="#2C302E" stroke-width="1.5"/>
        ` : ''}
        ${techoBook}
      `;
    }

    const showBeanie = !indoorMode && Boolean(theme.has_beanie);
    const rimHalo = (theme.lighting_tier || 1) >= 3
      ? `<circle cx="50" cy="48" r="34" fill="url(#warmRimGlow)" opacity="0.55"/>`
      : '';

    return `
      <svg viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg" role="img"
           aria-label="DanDan Q-version character illustration (${revision?.revision_id || 'v2.1'})">
        <defs>
          <radialGradient id="warmRimGlow" cx="50%" cy="40%" r="55%">
            <stop offset="0%" stop-color="#F3DF8B" stop-opacity="0.65"/>
            <stop offset="100%" stop-color="#FCF9F2" stop-opacity="0"/>
          </radialGradient>
        </defs>
        ${rimHalo}
        ${bodySvg}
        <rect x="46" y="59" width="8" height="9" rx="3" fill="${skinColor}"/>
        <circle cx="50" cy="46" r="19" fill="${skinColor}" stroke="#2C302E" stroke-width="1.8"/>
        <ellipse cx="38" cy="52" rx="3.8" ry="2.2" fill="#E68B82" opacity="${expr.blushOpacity}"/>
        <ellipse cx="62" cy="52" rx="3.8" ry="2.2" fill="#E68B82" opacity="${expr.blushOpacity}"/>
        <!-- Locked Left-Cheek Beauty Mark -->
        <circle cx="58.5" cy="54.2" r="1.05" fill="#5A453D"/>
        ${renderSilverBobHair(hairColor, showBeanie, theme.hat_color, theme.lighting_tier || 2)}
        ${expr.eyes}
        ${expr.mouth}
        ${expr.fx}
      </svg>
    `;
  }

  function renderMiniAvatar(dna, revision, expressionId) {
    const hairColor = dna?.hair?.color_hex || '#C2C2C6';
    const eyeColor = dna?.eyes?.color_hex || '#6E5A4E';
    const theme = revision?.chibi_theme || {};
    const expr = getFaceFeatures(expressionId || 'happy', eyeColor);

    return `
      <svg viewBox="16 14 68 68" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="DanDan mini avatar">
        <circle cx="50" cy="48" r="19" fill="#F1D2C2" stroke="#2C302E" stroke-width="1.8"/>
        <ellipse cx="38" cy="53" rx="3.6" ry="2" fill="#E68B82" opacity="${expr.blushOpacity}"/>
        <ellipse cx="62" cy="53" rx="3.6" ry="2" fill="#E68B82" opacity="${expr.blushOpacity}"/>
        <circle cx="58.5" cy="55.2" r="1.05" fill="#5A453D"/>
        ${renderSilverBobHair(hairColor, Boolean(theme.has_beanie), theme.hat_color, theme.lighting_tier || 2)}
        ${expr.eyes}
        ${expr.mouth}
      </svg>
    `;
  }

  function renderSleepingChibi(dna, revision) {
    const hairColor = dna?.hair?.color_hex || '#C2C2C6';
    const pajamaColor = revision?.chibi_theme?.pajama_color || '#D9CCE8';
    return `
      <svg viewBox="0 0 240 96" width="210" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="DanDan sleeping in pajamas">
        <rect x="24" y="50" width="192" height="36" rx="10" fill="#FFFDF8" stroke="#2C302E" stroke-width="2"/>
        <ellipse cx="60" cy="56" rx="28" ry="15" fill="#F4EFE6" stroke="#2C302E" stroke-width="1.8"/>
        <path d="M40 53 C40 34, 78 34, 78 53 C79 62, 74 66, 68 66 L50 66 C44 66, 39 62, 40 53 Z"
              fill="${hairColor}" stroke="#2C302E" stroke-width="1.8"/>
        <circle cx="59" cy="55" r="12.5" fill="#F1D2C2" stroke="#2C302E" stroke-width="1.6"/>
        <path d="M52 55 Q54.5 57.5 57 55 M61 55 Q63.5 57.5 66 55" stroke="#6E5A4E" stroke-width="1.5" fill="none" stroke-linecap="round"/>
        <circle cx="64.5" cy="58.5" r="0.9" fill="#5A453D"/>
        <path d="M57 60 Q59 61.5 61 60" stroke="#8C5349" stroke-width="1.3" fill="none" stroke-linecap="round"/>
        <path d="M84 54 C96 46, 185 46, 206 54 L206 81 C206 83, 204 85, 201 85 L84 85 Z"
              fill="${pajamaColor}" stroke="#2C302E" stroke-width="2"/>
        <path d="M108 60 Q135 55 162 61 M120 71 Q150 67 184 72" stroke="rgba(44,48,46,0.22)" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <text x="92" y="37" font-size="11" font-weight="700" fill="#5B7A94">z</text>
        <text x="104" y="28" font-size="15" font-weight="800" fill="#5B7A94">Z</text>
        <text x="122" y="27" font-size="12" font-weight="600" fill="#6E736F">おやすみ</text>
      </svg>
    `;
  }

  global.DanDanChibi = {
    renderFullChibi,
    renderMiniAvatar,
    renderSleepingChibi
  };
})(window);
