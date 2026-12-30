import { FONT_MONO, esc, renderTechIcon } from './theme.mjs';

export function renderStackCard(data, theme) {
  const width = 850;
  const items = (data.stack || ['CSS', 'HTML', 'JavaScript']).slice(0, 7);
  const tileW = 98;
  const tileH = 100;
  const tileGap = 14;
  const startX = 34;
  const startY = 66;
  const height = 192;

  const tilesSvg = items
    .map((name, idx) => {
      const x = startX + idx * (tileW + tileGap);
      const delay = (0.2 + idx * 0.13).toFixed(2);
      const iconX = x + Math.round((tileW - 36) / 2);
      const iconY = startY + 18;
      return `
  <g class="stack-tile" style="animation-delay:${delay}s">
    <rect x="${x}" y="${startY}" width="${tileW}" height="${tileH}" rx="10" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    <g transform="translate(${iconX}, ${iconY})">
      ${renderTechIcon(name)}
    </g>
    <text class="tile-label" x="${x + tileW / 2}" y="${startY + 80}" text-anchor="middle">${esc(name)}</text>
  </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Tech stack">
  <style><![CDATA[
    .title {
      font-family: ${FONT_MONO};
      font-size: 16px;
      font-weight: 700;
      fill: ${theme.text};
    }
    .cmd {
      font-family: ${FONT_MONO};
      font-size: 13px;
      fill: ${theme.muted};
      clip-path: inset(0 100% 0 0);
      animation: typeCmd 0.75s steps(22, end) 0.12s forwards;
    }
    .stack-tile {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
      animation: cardFlipIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .tile-label {
      font-family: ${FONT_MONO};
      font-size: 12px;
      font-weight: 700;
      fill: ${theme.text};
    }
    @keyframes typeCmd {
      0% { clip-path: inset(0 100% 0 0); }
      100% { clip-path: inset(0 0 0 0); }
    }
    @keyframes cardFlipIn {
      0% { opacity: 0; transform: scaleX(0) translateY(6px); }
      65% { opacity: 1; transform: scaleX(1.04) translateY(0); }
      100% { opacity: 1; transform: scaleX(1) translateY(0); }
    }
  ]]></style>

  <rect x="0" y="0" width="${width}" height="${height}" rx="16" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>

  <!-- Header -->
  <rect x="34" y="29" width="11" height="11" rx="2.5" fill="${theme.accent}"/>
  <text class="title" x="55" y="40">stack</text>
  <text class="cmd" x="118" y="40">ls ~/stack | wc -l  ${items.length}</text>

  <!-- Flipping Stack Tiles -->
  ${tilesSvg}
</svg>`;
}
