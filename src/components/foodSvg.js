// 26 Semi-Realistic SVG Food & Drink Illustrations + Brand Packaging Wordmark
(function(global) {
  function esc(s) {
    return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function renderFoodSvg(type, brandName, brandColor, brandAccent, sizeClass) {
    const color = brandColor || '#FF5A1F';
    const accent = brandAccent || '#FFF7ED';
    const wordmark = esc((brandName || 'PESANIN').slice(0, 10).toUpperCase());
    const uid = 'g_' + Math.random().toString(36).slice(2, 8);
    const cls = sizeClass || 'w-16 h-16';

    const defs = `
      <defs>
        <linearGradient id="${uid}_bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="${accent}" stop-opacity="0.30"/>
        </linearGradient>
        <linearGradient id="${uid}_brand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${color}"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0.82"/>
        </linearGradient>
        <linearGradient id="${uid}_bun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#F6AD55"/>
          <stop offset="100%" stop-color="#C05621"/>
        </linearGradient>
        <linearGradient id="${uid}_gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FDE047"/>
          <stop offset="100%" stop-color="#D97706"/>
        </linearGradient>
        <linearGradient id="${uid}_choco" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#78350F"/>
          <stop offset="100%" stop-color="#451A03"/>
        </linearGradient>
        <linearGradient id="${uid}_cup" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>
          <stop offset="50%" stop-color="#F8FAFC" stop-opacity="0.85"/>
          <stop offset="100%" stop-color="#CBD5E1" stop-opacity="0.90"/>
        </linearGradient>
        <filter id="${uid}_sh" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#000000" flood-opacity="0.18"/>
        </filter>
      </defs>
    `;

    const steam = `
      <path d="M36 22 Q33 16 37 11" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M50 20 Q47 14 51 9" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M64 22 Q61 16 65 11" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="2" fill="none" stroke-linecap="round"/>
    `;

    const tag = `
      <g transform="translate(8,76)">
        <rect x="0" y="0" width="84" height="16" rx="5" fill="url(#${uid}_brand)" filter="url(#${uid}_sh)"/>
        <text x="42" y="11" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="7.5" fill="#FFFFFF" letter-spacing="0.4">${wordmark}</text>
      </g>
    `;

    let art = '';
    switch (type) {
      case 'burger':
        art = `
          <ellipse cx="50" cy="70" rx="30" ry="6" fill="#000" fill-opacity="0.14"/>
          <path d="M22 57 Q22 68 50 68 Q78 68 78 57 Z" fill="url(#${uid}_bun)" filter="url(#${uid}_sh)"/>
          <rect x="20" y="49" width="60" height="8" rx="4" fill="#5B2A14"/>
          <path d="M22 49 L35 55 L46 49 L58 55 L78 49 Z" fill="#FACC15"/>
          <path d="M21 46 Q28 42 35 46 Q43 42 50 46 Q58 42 65 46 Q73 42 79 46" stroke="#22C55E" stroke-width="4" fill="none" stroke-linecap="round"/>
          <rect x="25" y="41" width="50" height="4" rx="2" fill="#EF4444"/>
          <path d="M22 42 Q22 18 50 18 Q78 18 78 42 Z" fill="url(#${uid}_bun)" filter="url(#${uid}_sh)"/>
          <path d="M30 26 Q42 21 56 24" stroke="#FFF" stroke-opacity="0.45" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <circle cx="38" cy="28" r="1.5" fill="#FEF3C7"/><circle cx="52" cy="25" r="1.5" fill="#FEF3C7"/><circle cx="63" cy="30" r="1.5" fill="#FEF3C7"/>
        `;
        break;
      case 'ayam':
        art = `
          <ellipse cx="50" cy="70" rx="28" ry="6" fill="#000" fill-opacity="0.14"/>
          <path d="M22 44 L78 44 L72 72 L28 72 Z" fill="url(#${uid}_brand)" filter="url(#${uid}_sh)"/>
          <circle cx="40" cy="40" r="14" fill="#D97706"/><circle cx="58" cy="38" r="15" fill="#B45309"/>
          <circle cx="48" cy="32" r="13" fill="#F59E0B"/>
          <path d="M36 28 Q45 23 54 27" stroke="#FEF3C7" stroke-opacity="0.6" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          ${steam}
        `;
        break;
      case 'kentang':
        art = `
          <g filter="url(#${uid}_sh)">
            <rect x="29" y="18" width="6" height="32" rx="2" fill="url(#${uid}_gold)" transform="rotate(-8 32 30)"/>
            <rect x="38" y="14" width="6" height="36" rx="2" fill="url(#${uid}_gold)" transform="rotate(-3 41 30)"/>
            <rect x="47" y="12" width="6" height="38" rx="2" fill="url(#${uid}_gold)"/>
            <rect x="56" y="15" width="6" height="35" rx="2" fill="url(#${uid}_gold)" transform="rotate(4 59 30)"/>
            <rect x="64" y="19" width="6" height="31" rx="2" fill="url(#${uid}_gold)" transform="rotate(9 67 30)"/>
            <path d="M24 38 L76 38 L68 74 L32 74 Z" fill="url(#${uid}_brand)"/>
            <path d="M24 38 Q50 47 76 38" fill="#FFFFFF" fill-opacity="0.2"/>
          </g>
        `;
        break;
      case 'nasi_telur':
        art = `
          <ellipse cx="50" cy="54" rx="34" ry="20" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2" filter="url(#${uid}_sh)"/>
          <path d="M26 52 Q36 32 50 48 Q44 62 28 60 Z" fill="#FFFFFF" stroke="#E2E8F0"/>
          <path d="M46 42 Q64 34 72 48 Q74 62 56 62 Q44 60 46 42 Z" fill="#FEFCE8" stroke="#FDE047"/>
          <circle cx="60" cy="49" r="7" fill="#F59E0B"/>
          <circle cx="58" cy="47" r="2.2" fill="#FEF08A"/>
          <circle cx="38" cy="58" r="4" fill="#DC2626"/>
        `;
        break;
      case 'pasta':
        art = `
          <ellipse cx="50" cy="58" rx="33" ry="16" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2" filter="url(#${uid}_sh)"/>
          <path d="M24 52 Q38 30 50 38 Q62 28 76 52 Q62 64 50 62 Q36 64 24 52 Z" fill="#FBBF24"/>
          <path d="M28 50 Q42 40 54 49 Q66 42 72 52" stroke="#D97706" stroke-width="2.5" fill="none"/>
          <circle cx="50" cy="45" r="8" fill="#DC2626" fill-opacity="0.85"/>
          <ellipse cx="47" cy="41" rx="3" ry="1.8" fill="#22C55E"/>
          ${steam}
        `;
        break;
      case 'pizza':
        art = `
          <g filter="url(#${uid}_sh)">
            <path d="M50 16 L80 68 Q50 76 20 68 Z" fill="#FDE047"/>
            <path d="M20 68 Q50 76 80 68 L76 62 Q50 69 24 62 Z" fill="#D97706"/>
            <circle cx="48" cy="42" r="5" fill="#DC2626"/>
            <circle cx="60" cy="55" r="5" fill="#DC2626"/>
            <circle cx="38" cy="56" r="4.5" fill="#DC2626"/>
            <circle cx="50" cy="52" r="2.5" fill="#22C55E"/>
          </g>
        `;
        break;
      case 'es_kopi':
      case 'latte':
        art = `
          <g filter="url(#${uid}_sh)">
            <path d="M32 28 L68 28 L62 74 L38 74 Z" fill="url(#${uid}_cup)"/>
            <path d="M35 42 L65 42 L61 72 L39 72 Z" fill="${type === 'latte' ? '#C08457' : '#6F4E37'}"/>
            <path d="M34 35 L66 35 L65 44 L35 44 Z" fill="#FFFBEB" fill-opacity="0.85"/>
            <rect x="40" y="36" width="7" height="7" rx="1.5" fill="#E0F2FE" fill-opacity="0.8"/>
            <rect x="52" y="38" width="7" height="7" rx="1.5" fill="#E0F2FE" fill-opacity="0.8"/>
            <ellipse cx="50" cy="28" rx="19" ry="5" fill="#F8FAFC" stroke="#CBD5E1"/>
            <rect x="54" y="10" width="4" height="22" rx="2" fill="${color}" transform="rotate(12 56 20)"/>
          </g>
        `;
        break;
      case 'kopi_panas':
        art = `
          <ellipse cx="48" cy="68" rx="26" ry="5" fill="#CBD5E1" filter="url(#${uid}_sh)"/>
          <path d="M28 36 L68 36 L64 66 Q48 72 32 66 Z" fill="url(#${uid}_brand)" filter="url(#${uid}_sh)"/>
          <path d="M67 42 Q76 42 76 50 Q76 58 65 58" stroke="${color}" stroke-width="4" fill="none"/>
          <ellipse cx="48" cy="36" rx="20" ry="5" fill="#3E2723"/>
          <path d="M40 36 Q48 33 56 36" stroke="#FDE68A" stroke-width="1.5" fill="none"/>
          ${steam}
        `;
        break;
      case 'boba':
        art = `
          <g filter="url(#${uid}_sh)">
            <path d="M32 26 L68 26 L62 74 L38 74 Z" fill="#FDE68A"/>
            <path d="M35 38 L65 38 L61 72 L39 72 Z" fill="#D97706" fill-opacity="0.55"/>
            <circle cx="43" cy="67" r="3" fill="#1F2937"/><circle cx="50" cy="68" r="3" fill="#1F2937"/>
            <circle cx="57" cy="66" r="3" fill="#1F2937"/><circle cx="47" cy="62" r="3" fill="#1F2937"/>
            <circle cx="54" cy="61" r="3" fill="#1F2937"/>
            <path d="M32 26 Q50 14 68 26 Z" fill="#FFFFFF" fill-opacity="0.7" stroke="#CBD5E1"/>
            <rect x="48" y="8" width="6" height="26" rx="2" fill="#111827"/>
          </g>
        `;
        break;
      case 'minuman_es':
        art = `
          <g filter="url(#${uid}_sh)">
            <path d="M33 26 L67 26 L61 74 L39 74 Z" fill="url(#${uid}_cup)"/>
            <path d="M36 36 L64 36 L60 72 L40 72 Z" fill="#FB7185" fill-opacity="0.82"/>
            <circle cx="44" cy="44" r="5" fill="#FDE047"/>
            <rect x="50" y="40" width="7" height="7" rx="1.5" fill="#E0F2FE" fill-opacity="0.85"/>
            <rect x="46" y="10" width="4" height="26" rx="2" fill="#F43F5E" transform="rotate(-10 48 20)"/>
          </g>
        `;
        break;
      case 'es_krim':
        art = `
          <g filter="url(#${uid}_sh)">
            <path d="M36 44 L64 44 L50 75 Z" fill="#F59E0B"/>
            <path d="M40 50 L60 50 M44 58 L56 58" stroke="#B45309" stroke-width="1.5"/>
            <circle cx="50" cy="36" r="14" fill="#FFFBEB"/>
            <circle cx="43" cy="27" r="9" fill="#FBCFE8"/>
            <circle cx="56" cy="27" r="9" fill="#92400E"/>
            <circle cx="50" cy="17" r="4" fill="#EF4444"/>
          </g>
        `;
        break;
      case 'croissant':
        art = `
          <g filter="url(#${uid}_sh)">
            <path d="M18 54 Q26 30 50 28 Q74 30 82 54 Q68 62 50 56 Q32 62 18 54 Z" fill="url(#${uid}_bun)"/>
            <path d="M35 31 Q39 44 37 57 M50 28 Q50 43 50 56 M65 31 Q61 44 63 57" stroke="#92400E" stroke-width="2" fill="none"/>
            <path d="M32 36 Q50 32 66 36" stroke="#FEF3C7" stroke-opacity="0.6" stroke-width="2" fill="none" stroke-linecap="round"/>
          </g>
        `;
        break;
      case 'roti':
        art = `
          <g filter="url(#${uid}_sh)">
            <rect x="24" y="28" width="52" height="40" rx="12" fill="#FDE68A" stroke="#D97706" stroke-width="3"/>
            <rect x="30" y="34" width="40" height="28" rx="8" fill="#FEFCE8"/>
            <rect x="36" y="42" width="28" height="8" rx="3" fill="#78350F"/>
            <rect x="36" y="50" width="28" height="5" rx="2" fill="#FACC15"/>
          </g>
        `;
        break;
      case 'brownies':
        art = `
          <g filter="url(#${uid}_sh)">
            <path d="M22 44 L50 30 L78 44 L50 58 Z" fill="#78350F"/>
            <path d="M22 44 L50 58 L50 72 L22 58 Z" fill="#451A03"/>
            <path d="M78 44 L50 58 L50 72 L78 58 Z" fill="#5B2A14"/>
            <path d="M36 42 Q50 38 64 42" stroke="#FDE68A" stroke-width="2" fill="none"/>
          </g>
        `;
        break;
      case 'donat':
        art = `
          <g filter="url(#${uid}_sh)">
            <circle cx="50" cy="46" r="24" fill="#F59E0B"/>
            <path d="M27 44 Q32 22 50 22 Q68 22 73 44 Q65 48 58 43 Q50 48 42 43 Q35 48 27 44 Z" fill="#EC4899"/>
            <circle cx="50" cy="46" r="8" fill="#FFF7ED"/>
            <rect x="38" y="30" width="5" height="2" rx="1" fill="#FEF08A" transform="rotate(20 38 30)"/>
            <rect x="56" y="28" width="5" height="2" rx="1" fill="#93C5FD" transform="rotate(-25 56 28)"/>
            <rect x="62" y="38" width="5" height="2" rx="1" fill="#FFFFFF" transform="rotate(40 62 38)"/>
          </g>
        `;
        break;
      case 'kue_potong':
        art = `
          <g filter="url(#${uid}_sh)">
            <path d="M22 42 L68 26 L78 48 L28 66 Z" fill="#FEF3C7"/>
            <path d="M22 42 L78 48 L78 66 L22 62 Z" fill="#FDE68A"/>
            <rect x="22" y="50" width="56" height="4" fill="#EC4899"/>
            <path d="M22 42 L68 26 L78 48 Z" fill="#FFFBEB"/>
            <circle cx="50" cy="34" r="5" fill="#EF4444"/>
          </g>
        `;
        break;
      case 'pancake':
        art = `
          <g filter="url(#${uid}_sh)">
            <ellipse cx="50" cy="62" rx="28" ry="8" fill="#D97706"/>
            <ellipse cx="50" cy="54" rx="26" ry="8" fill="#F59E0B"/>
            <ellipse cx="50" cy="46" rx="24" ry="8" fill="#FBBF24"/>
            <path d="M36 42 Q50 52 64 42 Q58 58 50 56 Q42 58 36 42 Z" fill="#92400E"/>
            <rect x="44" y="38" width="12" height="5" rx="1.5" fill="#FEF08A"/>
          </g>
        `;
        break;
      case 'sate':
        art = `
          <g filter="url(#${uid}_sh)">
            <line x1="20" y1="62" x2="72" y2="24" stroke="#FDE68A" stroke-width="2.5"/>
            <line x1="28" y1="68" x2="80" y2="30" stroke="#FDE68A" stroke-width="2.5"/>
            <ellipse cx="40" cy="48" rx="6" ry="4" fill="#92400E" transform="rotate(-35 40 48)"/>
            <ellipse cx="50" cy="40" rx="6" ry="4" fill="#78350F" transform="rotate(-35 50 40)"/>
            <ellipse cx="60" cy="33" rx="6" ry="4" fill="#92400E" transform="rotate(-35 60 33)"/>
            <ellipse cx="48" cy="53" rx="6" ry="4" fill="#78350F" transform="rotate(-35 48 53)"/>
            <ellipse cx="58" cy="46" rx="6" ry="4" fill="#92400E" transform="rotate(-35 58 46)"/>
            <ellipse cx="68" cy="38" rx="6" ry="4" fill="#78350F" transform="rotate(-35 68 38)"/>
          </g>
          ${steam}
        `;
        break;
      case 'mie':
      case 'soto':
        art = `
          <g filter="url(#${uid}_sh)">
            <path d="M22 44 L78 44 Q74 72 50 72 Q26 72 22 44 Z" fill="url(#${uid}_brand)"/>
            <ellipse cx="50" cy="44" rx="28" ry="8" fill="${type === 'soto' ? '#FDE047' : '#FEF3C7'}"/>
            <path d="M30 44 Q40 38 50 44 Q60 38 70 44" stroke="#D97706" stroke-width="3" fill="none"/>
            <circle cx="40" cy="42" r="5" fill="#9CA3AF"/>
            <circle cx="58" cy="42" r="5" fill="#FEFCE8"/><circle cx="58" cy="42" r="2.5" fill="#F59E0B"/>
            <line x1="56" y1="22" x2="78" y2="36" stroke="#78350F" stroke-width="2.5" stroke-linecap="round"/>
            <line x1="60" y1="18" x2="80" y2="32" stroke="#78350F" stroke-width="2.5" stroke-linecap="round"/>
          </g>
          ${steam}
        `;
        break;
      case 'udang':
        art = `
          <g filter="url(#${uid}_sh)">
            <ellipse cx="50" cy="54" rx="30" ry="14" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
            <path d="M34 52 Q40 34 58 38 Q68 42 62 54 Q52 50 46 56 Z" fill="#F97316"/>
            <path d="M62 54 L70 50 L68 58 Z" fill="#EA580C"/>
            <path d="M40 42 Q50 38 56 42" stroke="#FEF3C7" stroke-width="2" fill="none"/>
          </g>
        `;
        break;
      case 'katsu':
        art = `
          <g filter="url(#${uid}_sh)">
            <path d="M24 44 L76 44 Q72 72 50 72 Q28 72 24 44 Z" fill="#1E293B"/>
            <ellipse cx="50" cy="44" rx="26" ry="8" fill="#FFFFFF"/>
            <rect x="32" y="34" width="36" height="14" rx="5" fill="#D97706"/>
            <line x1="41" y1="34" x2="41" y2="48" stroke="#92400E" stroke-width="1.5"/>
            <line x1="50" y1="34" x2="50" y2="48" stroke="#92400E" stroke-width="1.5"/>
            <line x1="59" y1="34" x2="59" y2="48" stroke="#92400E" stroke-width="1.5"/>
            <circle cx="64" cy="40" r="4" fill="#22C55E"/>
          </g>
        `;
        break;
      case 'sushi':
        art = `
          <g filter="url(#${uid}_sh)">
            <rect x="22" y="54" width="56" height="10" rx="3" fill="#78350F"/>
            <rect x="28" y="38" width="20" height="14" rx="5" fill="#FFFFFF"/>
            <path d="M27 40 Q38 30 49 40 Z" fill="#F97316"/>
            <rect x="52" y="38" width="20" height="14" rx="5" fill="#FFFFFF"/>
            <path d="M51 40 Q62 30 73 40 Z" fill="#EF4444"/>
          </g>
        `;
        break;
      case 'gyoza':
        art = `
          <g filter="url(#${uid}_sh)">
            <ellipse cx="50" cy="56" rx="30" ry="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
            <path d="M28 52 Q38 36 52 50 Z" fill="#FDE68A" stroke="#D97706"/>
            <path d="M44 50 Q56 34 70 50 Z" fill="#FDE68A" stroke="#D97706"/>
          </g>
          ${steam}
        `;
        break;
      case 'takoyaki':
      default:
        art = `
          <g filter="url(#${uid}_sh)">
            <path d="M22 48 L78 48 L72 68 L28 68 Z" fill="#FDE68A" stroke="#D97706"/>
            <circle cx="36" cy="44" r="9" fill="#D97706"/>
            <circle cx="50" cy="42" r="9" fill="#B45309"/>
            <circle cx="64" cy="44" r="9" fill="#D97706"/>
            <path d="M32 38 Q50 42 68 38" stroke="#451A03" stroke-width="2.5" fill="none"/>
            <path d="M34 40 Q50 44 66 40" stroke="#FEF9C3" stroke-width="1.5" fill="none"/>
          </g>
          ${steam}
        `;
        break;
    }

    return `
      <svg viewBox="0 0 100 100" class="${cls} rounded-xl shrink-0 select-none" xmlns="http://www.w3.org/2000/svg">
        ${defs}
        <rect x="0" y="0" width="100" height="100" rx="18" fill="url(#${uid}_bg)"/>
        ${art}
        ${tag}
      </svg>
    `;
  }

  global.PesaninSvg = { renderFoodSvg };
})(window);
