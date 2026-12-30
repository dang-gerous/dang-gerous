// Theme definitions, XML helpers, 5x7 dot-matrix pixel font, and tech icons

export const THEMES = {
  crimson: {
    bg: '#0D0707',
    surface: '#160C0C',
    border: '#1E1111',
    accent: '#E51919',
    accentBright: '#FF5C5C',
    accentMid: '#B81414',
    accentDark: '#6B0C0C',
    accentDeep: '#3D0909',
    pixelLight: '#FF6E6E',
    pixelMid: '#B51A1A',
    pixelDark: '#470B0B',
    text: '#F5F0F0',
    muted: '#9E8F8F',
    dim: '#5E4E4E',
    wafflePalette: ['#E51919', '#E6DFDF', '#FF6B6B', '#8C1D1D', '#5E4E4E'],
    heatLevels: ['#1A0F0F', '#4D0F0F', '#8F1414', '#D91B1B', '#FF5252'],
  },
  emerald: {
    bg: '#070D09',
    surface: '#0C1710',
    border: '#112418',
    accent: '#10B981',
    accentBright: '#6EE7B7',
    accentMid: '#059669',
    accentDark: '#065F46',
    accentDeep: '#064E3B',
    pixelLight: '#6EE7B7',
    pixelMid: '#10B981',
    pixelDark: '#064E3B',
    text: '#ECFDF5',
    muted: '#8FA89B',
    dim: '#4E6659',
    wafflePalette: ['#10B981', '#E2EFE8', '#6EE7B7', '#047857', '#4E6659'],
    heatLevels: ['#0E1C13', '#0B3B24', '#0A6E3E', '#10B981', '#6EE7B7'],
  },
  cyan: {
    bg: '#070B0F',
    surface: '#0D141C',
    border: '#13202E',
    accent: '#06B6D4',
    accentBright: '#67E8F9',
    accentMid: '#0891B2',
    accentDark: '#155E75',
    accentDeep: '#164E63',
    pixelLight: '#67E8F9',
    pixelMid: '#06B6D4',
    pixelDark: '#164E63',
    text: '#ECFEFF',
    muted: '#8BA2B0',
    dim: '#4D616E',
    wafflePalette: ['#06B6D4', '#E2EEF2', '#67E8F9', '#0E7490', '#4D616E'],
    heatLevels: ['#0E1821', '#10384A', '#0D6B85', '#06B6D4', '#67E8F9'],
  },
  amber: {
    bg: '#0D0A06',
    surface: '#17120B',
    border: '#261D11',
    accent: '#F59E0B',
    accentBright: '#FCD34D',
    accentMid: '#D97706',
    accentDark: '#92400E',
    accentDeep: '#78350F',
    pixelLight: '#FCD34D',
    pixelMid: '#D97706',
    pixelDark: '#57280B',
    text: '#FFFBEB',
    muted: '#A89B87',
    dim: '#665A48',
    wafflePalette: ['#F59E0B', '#F0EAE0', '#FCD34D', '#B45309', '#665A48'],
    heatLevels: ['#1C160D', '#4A2F0C', '#8F530B', '#F59E0B', '#FCD34D'],
  },
};

export const FONT_MONO =
  "'JetBrains Mono', 'Fira Code', 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace";

export function getTheme(name = 'crimson') {
  return THEMES[name] || THEMES.crimson;
}

export function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function truncate(str = '', max = 56) {
  const s = String(str || '').trim();
  if (s.length <= max) return s;
  return `${s.slice(0, max - 1).trimEnd()}…`;
}

export function formatNum(n = 0) {
  const num = Number(n) || 0;
  if (num >= 1000000) return `${(num / 1000000).toFixed(1).replace(/\.0$/, '')}m`;
  if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(num);
}

export function formatComma(n = 0) {
  return (Number(n) || 0).toLocaleString('en-US');
}

// 5x7 dot-matrix bitmap font for uppercase letters, digits, and basic symbols
export const PIXEL_FONT = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};

// Pixel Octocat bitmap (24x22): '.' empty, 'D' dark body, 'M' mid crimson outline, 'L' bright face/platform, 'E' eyes
export const OCTOCAT_GRID = [
  '.....MM..........MM.....',
  '....MLDM........MDLM....',
  '....MDMMMMMMMMMMMMDM....',
  '....MDDDDDDDDDDDDDDM....',
  '...MDDDDDDDDDDDDDDDDM...',
  '...MDDDDDDDDDDDDDDDDM...',
  '...MDDDDLLLLLLLLDDDDM...',
  '..MDDDDLLLLLLLLLLDDDDM..',
  '..MDDDLLLLELLLELLLDDDM..',
  'LLMMDDLLLLELLLELLLDDMMLL',
  '.LLMDDLLLLLLLLLLLLDDMLL.',
  '..MDDDDLLLLLLLLLLDDDDM..',
  '....MDDDLLLLLLLLDDDM....',
  '...L..MDDDDDDDDDDM......',
  '....L..MDDDDDDDDM.......',
  '.....L.MDDDDDDDDM.......',
  '......LMDDMDDMDDM.......',
  '.....LLMDDMDDMDDMLL.....',
  '...LLLLMMDMDDMDMMLLLL...',
  '..LLLLLLMMMMMMMMLLLLLL..',
  '...LLLLLLLLLLLLLLLLLL...',
  '.....LLLLLLLLLLLLLL.....',
];

// Clean vector tech badges (rendered inside 36x36 viewBox)
export function renderTechIcon(name) {
  const key = String(name || '').toLowerCase().trim();
  const icons = {
    css: `<g transform="translate(0,0)">
      <path d="M5 3 L31 3 L28.5 29.5 L18 33 L7.5 29.5 Z" fill="#663399"/>
      <path d="M18 5.5 L28.5 5.5 L26.5 27.5 L18 30.2 Z" fill="#7E42B8"/>
      <path d="M11 10 L25 10 L24.2 14 L18 14 L18 17 L23.8 17 L23 24.5 L18 26 L13 24.5 L12.6 20.5 L16 20.5 L16.2 22.3 L18 22.8 L19.8 22.3 L20.1 19.5 L12.4 19.5 L12.1 16.5 L19.8 13.5 L11.5 13.5 Z" fill="#FFFFFF"/>
    </g>`,
    html: `<g>
      <path d="M5 3 L31 3 L28.5 29.5 L18 33 L7.5 29.5 Z" fill="#E34F26"/>
      <path d="M18 5.5 L28.5 5.5 L26.5 27.5 L18 30.2 Z" fill="#F06529"/>
      <path d="M11 10 L25 10 L24.6 13.5 L14.8 13.5 L15.1 16.8 L24.3 16.8 L23.5 25 L18 26.8 L12.5 25 L12.1 20.5 L15.6 20.5 L15.8 22.5 L18 23.2 L20.2 22.5 L20.5 19.8 L12 19.8 Z" fill="#FFFFFF"/>
    </g>`,
    javascript: `<g>
      <rect x="3" y="3" width="30" height="30" rx="4" fill="#F7DF1E"/>
      <text x="20" y="27" text-anchor="middle" font-family="${FONT_MONO}" font-size="16" font-weight="800" fill="#111111">JS</text>
    </g>`,
    typescript: `<g>
      <rect x="3" y="3" width="30" height="30" rx="4" fill="#3178C6"/>
      <text x="20" y="27" text-anchor="middle" font-family="${FONT_MONO}" font-size="16" font-weight="800" fill="#FFFFFF">TS</text>
    </g>`,
    react: `<g>
      <circle cx="18" cy="18" r="3.2" fill="#61DAFB"/>
      <ellipse cx="18" cy="18" rx="14" ry="5.5" fill="none" stroke="#61DAFB" stroke-width="1.8"/>
      <ellipse cx="18" cy="18" rx="14" ry="5.5" fill="none" stroke="#61DAFB" stroke-width="1.8" transform="rotate(60 18 18)"/>
      <ellipse cx="18" cy="18" rx="14" ry="5.5" fill="none" stroke="#61DAFB" stroke-width="1.8" transform="rotate(120 18 18)"/>
    </g>`,
    'next.js': `<g>
      <circle cx="18" cy="18" r="15" fill="#111111" stroke="#EAEAEA" stroke-width="1.6"/>
      <path d="M12 24 L12 12 L25 27" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="23" y1="12" x2="23" y2="20" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
    </g>`,
    'node.js': `<g>
      <polygon points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5" fill="#339933"/>
      <text x="18" y="22.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="12" font-weight="800" fill="#FFFFFF">JS</text>
    </g>`,
    python: `<g>
      <rect x="7" y="4" width="15" height="14" rx="4" fill="#3776AB"/>
      <rect x="14" y="18" width="15" height="14" rx="4" fill="#FFD43B"/>
      <circle cx="12" cy="9" r="1.6" fill="#FFFFFF"/>
      <circle cx="24" cy="27" r="1.6" fill="#111111"/>
    </g>`,
    'c++': `<g>
      <polygon points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5" fill="#00599C"/>
      <polygon points="18,3 31,10.5 31,25.5 18,18" fill="#004482"/>
      <text x="18" y="22.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="11.5" font-weight="800" fill="#FFFFFF">C++</text>
    </g>`,
    'html/css': `<g>
      <path d="M3 4 L18 4 L18 32 L5.5 28.5 Z" fill="#E34F26"/>
      <path d="M18 4 L33 4 L30.5 28.5 L18 32 Z" fill="#663399"/>
      <text x="11" y="21.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="800" fill="#FFFFFF">5</text>
      <text x="25" y="21.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="800" fill="#FFFFFF">3</text>
    </g>`,
    go: `<g>
      <rect x="3" y="8" width="30" height="20" rx="10" fill="#00ADD8"/>
      <text x="18" y="22" text-anchor="middle" font-family="${FONT_MONO}" font-size="13" font-weight="800" fill="#FFFFFF">GO</text>
    </g>`,
    rust: `<g>
      <circle cx="18" cy="18" r="14" fill="#DEA584"/>
      <text x="18" y="23" text-anchor="middle" font-family="${FONT_MONO}" font-size="14" font-weight="800" fill="#1A110B">RS</text>
    </g>`,
    docker: `<g>
      <rect x="4" y="16" width="28" height="12" rx="4" fill="#2496ED"/>
      <rect x="8" y="10" width="5" height="5" rx="1" fill="#63B8FF"/>
      <rect x="15" y="10" width="5" height="5" rx="1" fill="#63B8FF"/>
      <rect x="22" y="10" width="5" height="5" rx="1" fill="#63B8FF"/>
      <rect x="15" y="4" width="5" height="5" rx="1" fill="#63B8FF"/>
    </g>`,
    tailwind: `<g>
      <path d="M6 16 C9 10 14 10 18 14 C22 18 27 18 30 12 C27 18 22 18 18 14 C14 10 9 10 6 16 Z" fill="#38BDF8"/>
      <path d="M6 23 C9 17 14 17 18 21 C22 25 27 25 30 19" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/>
      <path d="M6 15 C9 9 14 9 18 13 C22 17 27 17 30 11" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/>
    </g>`,
  };

  if (icons[key]) return icons[key];

  // Generic crisp monogram badge for any custom stack item
  const abbr = esc(name.slice(0, 2).toUpperCase());
  return `<g>
    <rect x="3" y="3" width="30" height="30" rx="6" fill="#2B1414" stroke="#E51919" stroke-width="1.5"/>
    <text x="18" y="23" text-anchor="middle" font-family="${FONT_MONO}" font-size="13" font-weight="700" fill="#F5F0F0">${abbr}</text>
  </g>`;
}
