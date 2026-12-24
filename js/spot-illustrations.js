/**
 * spot-illustrations.js
 * Hand-drawn Soft Japanese Techo spot SVG illustrations for diary entries.
 */
(function (global) {
  'use strict';

  const ARTS = {
    tea_cup: `
      <svg viewBox="0 0 64 56" width="54" height="48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M14 22 H44 V35 C44 43 38 48 29 48 C20 48 14 43 14 35 Z" fill="#F3DF8B" stroke="#2C302E" stroke-width="2" stroke-linejoin="round"/>
        <path d="M44 26 H50 C54 26 54 38 50 38 H44" fill="none" stroke="#2C302E" stroke-width="2" stroke-linecap="round"/>
        <path d="M10 49 H48" stroke="#C88D32" stroke-width="2" stroke-linecap="round"/>
        <path d="M23 16 Q21 11 24 7 M30 15 Q28 10 31 6 M37 16 Q35 11 38 7" fill="none" stroke="#6E736F" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
    suv_snow: `
      <svg viewBox="0 0 68 56" width="58" height="48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M12 36 L16 22 H42 L50 28 H58 V38 H10 Z" fill="#5B7A94" stroke="#2C302E" stroke-width="2" stroke-linejoin="round"/>
        <rect x="20" y="25" width="11" height="7" rx="1.5" fill="#FCF9F2" stroke="#2C302E" stroke-width="1.4"/>
        <rect x="34" y="25" width="9" height="7" rx="1.5" fill="#FCF9F2" stroke="#2C302E" stroke-width="1.4"/>
        <circle cx="21" cy="39" r="6" fill="#2C302E"/><circle cx="21" cy="39" r="2.5" fill="#D8CEC2"/>
        <circle cx="48" cy="39" r="6" fill="#2C302E"/><circle cx="48" cy="39" r="2.5" fill="#D8CEC2"/>
        <path d="M8 14 L12 10 M12 14 L8 10 M54 12 L58 8 M58 12 L54 8" stroke="#5B7A94" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`,
    ice_lake: `
      <svg viewBox="0 0 68 56" width="58" height="48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M8 38 L24 14 L38 30 L49 18 L60 38 Z" fill="#E6DFD3" stroke="#2C302E" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M24 14 L29 22 L24 20 L19 23 Z" fill="#FFFDF8"/>
        <ellipse cx="34" cy="43" rx="26" ry="7" fill="#5B7A94" opacity="0.32" stroke="#2C302E" stroke-width="1.6"/>
        <path d="M20 43 Q34 40 48 43" fill="none" stroke="#FCF9F2" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
    noodle_bowl: `
      <svg viewBox="0 0 64 56" width="54" height="48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M10 26 H54 C54 41 44 48 32 48 C20 48 10 41 10 26 Z" fill="#EBB4B0" stroke="#2C302E" stroke-width="2"/>
        <path d="M16 26 Q24 20 32 26 Q40 20 48 26" fill="#F3DF8B" stroke="#2C302E" stroke-width="1.5"/>
        <line x1="34" y1="22" x2="54" y2="8" stroke="#8C6D46" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="38" y1="24" x2="58" y2="12" stroke="#8C6D46" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M20 17 Q18 12 21 8 M27 15 Q25 10 28 6" fill="none" stroke="#6E736F" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`,
    snow_cabin: `
      <svg viewBox="0 0 64 56" width="54" height="48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M10 28 L32 11 L54 28 Z" fill="#FCF9F2" stroke="#2C302E" stroke-width="2" stroke-linejoin="round"/>
        <rect x="16" y="28" width="32" height="20" rx="2" fill="#D8B68A" stroke="#2C302E" stroke-width="2"/>
        <rect x="27" y="34" width="10" height="14" rx="1.5" fill="#C45B4D" stroke="#2C302E" stroke-width="1.6"/>
        <rect x="42" y="13" width="5" height="9" fill="#6E736F" stroke="#2C302E" stroke-width="1.4"/>
      </svg>`,
    mutton_pot: `
      <svg viewBox="0 0 64 56" width="54" height="48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <ellipse cx="32" cy="27" rx="22" ry="7" fill="#C45B4D" stroke="#2C302E" stroke-width="2"/>
        <path d="M10 27 V38 C10 45 20 49 32 49 C44 49 54 45 54 38 V27" fill="#4A4D52" stroke="#2C302E" stroke-width="2"/>
        <path d="M6 30 H10 M54 30 H58" stroke="#2C302E" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="26" cy="27" r="2.2" fill="#4E7E5F"/><circle cx="36" cy="26" r="2" fill="#F3DF8B"/>
        <path d="M24 16 Q22 11 25 7 M33 15 Q31 10 34 6 M42 16 Q40 11 43 7" fill="none" stroke="#6E736F" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`,
    hotel_key: `
      <svg viewBox="0 0 64 56" width="54" height="48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="10" y="24" width="44" height="20" rx="5" fill="#F4EFE6" stroke="#2C302E" stroke-width="2"/>
        <rect x="14" y="16" width="16" height="10" rx="4" fill="#FCF9F2" stroke="#2C302E" stroke-width="1.8"/>
        <path d="M28 24 H50 C52 24 54 26 54 28 V42 H28 Z" fill="#A9CBB7" stroke="#2C302E" stroke-width="1.8"/>
        <circle cx="48" cy="14" r="5" fill="#F3DF8B" stroke="#2C302E" stroke-width="1.6"/>
        <path d="M48 19 V24" stroke="#2C302E" stroke-width="1.6"/>
      </svg>`,
    frost_mist: `
      <svg viewBox="0 0 64 56" width="54" height="48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M22 44 L32 10 L42 44 Z" fill="#A9CBB7" stroke="#2C302E" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M12 44 L20 22 L28 44 Z" fill="#E6DFD3" stroke="#2C302E" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M10 47 Q24 43 38 47 Q48 49 56 46" fill="none" stroke="#5B7A94" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="48" cy="16" r="5" fill="#F3DF8B" opacity="0.85"/>
      </svg>`,
    russian_house: `
      <svg viewBox="0 0 64 56" width="54" height="48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M16 26 L32 8 L48 26 Z" fill="#5B7A94" stroke="#2C302E" stroke-width="2" stroke-linejoin="round"/>
        <rect x="19" y="26" width="26" height="22" rx="2" fill="#F3DF8B" stroke="#2C302E" stroke-width="2"/>
        <rect x="27" y="31" width="10" height="10" rx="5" fill="#FCF9F2" stroke="#2C302E" stroke-width="1.6"/>
        <circle cx="32" cy="7" r="2.5" fill="#C88D32"/>
      </svg>`,
    sunset_river: `
      <svg viewBox="0 0 64 56" width="54" height="48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M16 32 A16 16 0 0 1 48 32 Z" fill="#C88D32" opacity="0.82" stroke="#2C302E" stroke-width="1.8"/>
        <path d="M8 34 H56" stroke="#2C302E" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M12 40 Q24 37 36 40 Q46 42 54 39" fill="none" stroke="#5B7A94" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M16 46 Q28 43 44 46" fill="none" stroke="#C45B4D" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`,
    grilled_fish: `
      <svg viewBox="0 0 68 56" width="58" height="48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <ellipse cx="34" cy="36" rx="26" ry="12" fill="#F4EFE6" stroke="#2C302E" stroke-width="1.8"/>
        <path d="M14 34 C22 23, 42 23, 52 34 C42 43, 22 43, 14 34 Z" fill="#C88D32" stroke="#2C302E" stroke-width="2"/>
        <path d="M52 34 L60 27 V41 Z" fill="#C88D32" stroke="#2C302E" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="22" cy="32.5" r="1.8" fill="#2C302E"/>
        <path d="M30 28 L33 38 M38 28 L41 38" stroke="#5A3A14" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M24 18 Q22 13 25 9 M35 17 Q33 12 36 8" fill="none" stroke="#6E736F" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`
  };

  global.DanDanSpotArt = {
    render(name) {
      return ARTS[name] || ARTS.tea_cup;
    }
  };
})(window);
