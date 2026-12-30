import { FONT_MONO, OCTOCAT_GRID, PIXEL_FONT, esc } from './theme.mjs';

function buildPixelWord(word, startX, startY, cellSize, gap) {
  const chars = String(word || 'DEV').toUpperCase().split('');
  const step = cellSize + gap;
  const pixels = [];
  let cursorCol = 0;

  chars.forEach((ch, charIdx) => {
    const glyph = PIXEL_FONT[ch] || PIXEL_FONT[' '];
    for (let r = 0; r < glyph.length; r++) {
      for (let c = 0; c < glyph[r].length; c++) {
        if (glyph[r][c] === '1') {
          const col = cursorCol + c;
          pixels.push({
            x: startX + col * step,
            y: startY + r * step,
            col,
            row: r,
            charIdx,
          });
        }
      }
    }
    cursorCol += 6; // 5 cols + 1 col letter spacing
  });

  return { pixels, totalCols: Math.max(cursorCol - 1, 1) };
}

export function renderHeroCard(data, theme) {
  const width = 850;
  const height = 240;

  const words =
    Array.isArray(data.hero?.flipWords) && data.hero.flipWords.length > 0
      ? data.hero.flipWords
      : ['DANG', 'PHAN'];
  const role = data.hero?.role || 'Full-Stack Developer';
  const location = data.hero?.location || 'Ho Chi Minh City';

  // Build pixel Octocat on the left (24x22 grid)
  const avatarCell = 6.5;
  const avatarGap = 1.5;
  const avatarStep = avatarCell + avatarGap;
  const avatarStartX = 48;
  const avatarStartY = 32;

  const avatarRects = [];
  OCTOCAT_GRID.forEach((rowStr, r) => {
    for (let c = 0; c < rowStr.length; c++) {
      const ch = rowStr[c];
      if (ch === '.') continue;
      let fill = theme.pixelDark;
      let cls = 'octo-px';
      if (ch === 'M') fill = theme.pixelMid;
      else if (ch === 'L') fill = theme.pixelLight;
      else if (ch === 'E') {
        fill = theme.pixelMid;
        cls = 'octo-px octo-eye';
      }
      const x = (avatarStartX + c * avatarStep).toFixed(1);
      const y = (avatarStartY + r * avatarStep).toFixed(1);
      const delay = (r * 0.028 + c * 0.008).toFixed(3);
      avatarRects.push(
        `<rect class="${cls}" x="${x}" y="${y}" width="${avatarCell}" height="${avatarCell}" rx="1.2" fill="${fill}" style="animation-delay:${delay}s"/>`
      );
    }
  });

  // Auto-fit dot-matrix word sizing to available right-hand area (x: 295..815 => 520px)
  const maxLen = Math.max(...words.map((w) => String(w).length), 3);
  const maxCols = maxLen * 6 - 1;
  const maxWidth = 510;
  const cellSize = Math.min(15, Math.max(8, Math.floor((maxWidth / maxCols) * 0.84)));
  const gap = Math.max(2, Math.round(cellSize * 0.16));
  const titleX = 295;
  const titleY = 30 + Math.round((118 - 7 * (cellSize + gap)) / 2);

  // Build flipping word layers
  const wordCount = words.length;
  const slotSec = 3.2;
  const cycleSec = wordCount * slotSec;

  let flipKeyframes = '';
  const wordGroups = words.map((word, wIdx) => {
    const { pixels } = buildPixelWord(word, titleX, titleY, cellSize, gap);

    if (wordCount === 1) {
      const rects = pixels
        .map((p) => {
          const d = (0.15 + p.col * 0.035 + p.row * 0.015).toFixed(3);
          return `<rect class="px-single" x="${p.x}" y="${p.y}" width="${cellSize}" height="${cellSize}" rx="2.5" fill="${theme.accent}" style="animation-delay:${d}s"/>`;
        })
        .join('\n      ');
      return `<g class="word-layer">${rects}</g>`;
    }

    // Percentage window for this word in the full cycle
    const startPct = (wIdx / wordCount) * 100;
    const endPct = ((wIdx + 1) / wordCount) * 100;
    const flipInEnd = startPct + (100 / wordCount) * 0.14;
    const flipOutStart = endPct - (100 / wordCount) * 0.14;

    flipKeyframes += `
    @keyframes flipWord${wIdx} {
      0%, ${Math.max(0, startPct - 0.01).toFixed(2)}% { opacity: 0; transform: scaleY(0); }
      ${startPct.toFixed(2)}% { opacity: 0; transform: scaleY(0); }
      ${flipInEnd.toFixed(2)}% { opacity: 1; transform: scaleY(1); }
      ${flipOutStart.toFixed(2)}% { opacity: 1; transform: scaleY(1); }
      ${endPct.toFixed(2)}%, 100% { opacity: 0; transform: scaleY(0); }
    }`;

    const rects = pixels
      .map((p) => {
        // Subtle column wave offset so letters flip across like a split-flap board
        const waveOffset = (p.col * 0.025).toFixed(3);
        return `<rect class="px-flip px-w${wIdx}" x="${p.x}" y="${p.y}" width="${cellSize}" height="${cellSize}" rx="2.5" fill="${theme.accent}" style="animation-delay:${waveOffset}s"/>`;
      })
      .join('\n      ');

    return `<g class="word-layer word-${wIdx}">${rects}</g>`;
  });

  const wordClasses = words
    .map(
      (_, wIdx) =>
        `.px-w${wIdx} { animation: flipWord${wIdx} ${cycleSec.toFixed(1)}s cubic-bezier(0.22, 1, 0.36, 1) infinite; }`
    )
    .join('\n    ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(words.join(' '))} - ${esc(role)}">
  <style><![CDATA[
    .card-bg { fill: ${theme.bg}; }
    .role-text {
      font-family: ${FONT_MONO};
      font-size: 16px;
      font-weight: 700;
      fill: ${theme.text};
      clip-path: inset(0 100% 0 0);
      animation: appendReveal 0.85s steps(28, end) 0.45s forwards;
    }
    .loc-group {
      opacity: 0;
      animation: appendSlide 0.55s ease-out 1.15s forwards;
    }
    .loc-text {
      font-family: ${FONT_MONO};
      font-size: 13px;
      font-weight: 400;
      fill: ${theme.muted};
    }
    .octo-px {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
      animation: pixelPop 0.35s ease-out forwards;
    }
    .octo-eye {
      animation: pixelPop 0.35s ease-out forwards, eyeBlink 4.8s ease-in-out 1.8s infinite;
    }
    .px-flip {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
    }
    .px-single {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
      animation: flipOnce 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    ${wordClasses}
    ${flipKeyframes}
    @keyframes pixelPop {
      0% { opacity: 0; transform: scale(0.4); }
      100% { opacity: 1; transform: scale(1); }
    }
    @keyframes eyeBlink {
      0%, 44%, 50%, 100% { opacity: 1; }
      47% { opacity: 0.15; }
    }
    @keyframes flipOnce {
      0% { opacity: 0; transform: scaleY(0); }
      100% { opacity: 1; transform: scaleY(1); }
    }
    @keyframes appendReveal {
      0% { clip-path: inset(0 100% 0 0); }
      100% { clip-path: inset(0 0 0 0); }
    }
    @keyframes appendSlide {
      0% { opacity: 0; transform: translateY(6px); }
      100% { opacity: 1; transform: translateY(0); }
    }
  ]]></style>

  <rect class="card-bg" x="0" y="0" width="${width}" height="${height}" rx="16" stroke="${theme.border}" stroke-width="1"/>

  <!-- Pixel Octocat Avatar -->
  <g id="avatar">
    ${avatarRects.join('\n    ')}
  </g>

  <!-- Flipping Dot-Matrix Title -->
  <g id="flip-title">
    ${wordGroups.join('\n    ')}
  </g>

  <!-- Appending Role & Location -->
  <text class="role-text" x="${titleX}" y="178">${esc(role)}</text>

  <g class="loc-group">
    <rect x="${titleX}" y="195" width="9" height="9" rx="2" fill="${theme.accent}"/>
    <text class="loc-text" x="${titleX + 18}" y="204">${esc(location)}</text>
  </g>
</svg>`;
}
