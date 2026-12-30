import { FONT_MONO, esc, formatNum } from './theme.mjs';

function logSegments(value, maxSeg = 11) {
  const n = Number(value) || 0;
  if (n <= 0) return 0;
  // Log10 scale: 1 -> 1 seg, 10 -> 3 seg, 100 -> 5 seg, 1k -> 8 seg, 10k+ -> 11 seg
  const segs = Math.round(Math.log10(n + 1) * 2.65);
  return Math.max(1, Math.min(maxSeg, segs));
}

export function renderStatsCard(data, theme) {
  const width = 850;
  const height = 250;

  const stats = data.stats || {
    commits: 0,
    prs: 0,
    issues: 0,
    stars: 0,
    repos: 0,
    languages: [
      { name: 'CSS', percent: 78 },
      { name: 'HTML', percent: 22 },
    ],
  };

  // Left half: Log-scale stacked bar chart (5 columns)
  const metrics = [
    { label: 'commits', value: stats.commits },
    { label: 'PRs', value: stats.prs },
    { label: 'issues', value: stats.issues },
    { label: 'stars', value: stats.stars },
    { label: 'repos', value: stats.repos },
  ];

  const barBaseY = 198;
  const segW = 54;
  const segH = 7;
  const segGap = 2.5;
  const colPositions = [64, 150, 236, 322, 408];

  const barsSvg = metrics
    .map((m, colIdx) => {
      const cx = colPositions[colIdx];
      const segCount = logSegments(m.value, 11);
      const segments = [];

      for (let s = 0; s < segCount; s++) {
        const y = barBaseY - (s + 1) * (segH + segGap);
        let fill = theme.accentDark;
        if (s === segCount - 1) fill = theme.accentBright;
        else if (s >= segCount - 5) fill = theme.accent;
        else if (s >= segCount - 8) fill = theme.accentMid;

        const delay = (0.2 + colIdx * 0.1 + s * 0.055).toFixed(3);
        segments.push(
          `<rect class="bar-seg" x="${cx - segW / 2}" y="${y.toFixed(1)}" width="${segW}" height="${segH}" rx="1.8" fill="${fill}" style="animation-delay:${delay}s"/>`
        );
      }

      const valueY = segCount > 0 ? barBaseY - segCount * (segH + segGap) - 10 : barBaseY - 12;
      const valDelay = (0.25 + colIdx * 0.1 + segCount * 0.055).toFixed(3);

      return `
  <g>
    ${segments.join('\n    ')}
    <text class="metric-val" x="${cx}" y="${valueY.toFixed(1)}" text-anchor="middle" style="animation-delay:${valDelay}s">${esc(formatNum(m.value))}</text>
    <text class="metric-lbl" x="${cx}" y="222" text-anchor="middle">${esc(m.label)}</text>
  </g>`;
    })
    .join('');

  // Right half: 10x10 waffle grid for languages
  const langs = (stats.languages || []).slice(0, 5);
  const totalPct = langs.reduce((sum, l) => sum + (Number(l.percent) || 0), 0) || 100;
  const cells = [];
  langs.forEach((l, lIdx) => {
    const count = Math.round(((Number(l.percent) || 0) / totalPct) * 100);
    const color = theme.wafflePalette[lIdx % theme.wafflePalette.length];
    for (let i = 0; i < count && cells.length < 100; i++) {
      cells.push(color);
    }
  });
  while (cells.length < 100) {
    cells.push(theme.wafflePalette[0]);
  }

  const waffleStartX = 486;
  const waffleStartY = 66;
  const wCell = 11.5;
  const wGap = 3;
  const wStep = wCell + wGap;

  const waffleSvg = cells
    .map((color, idx) => {
      const row = Math.floor(idx / 10);
      const col = idx % 10;
      const x = (waffleStartX + col * wStep).toFixed(1);
      const y = (waffleStartY + row * wStep).toFixed(1);
      const delay = (0.2 + (row + col) * 0.032).toFixed(3);
      return `<rect class="waffle-cell" x="${x}" y="${y}" width="${wCell}" height="${wCell}" rx="2.2" fill="${color}" style="animation-delay:${delay}s"/>`;
    })
    .join('\n    ');

  const legendSvg = langs
    .map((l, idx) => {
      const y = 78 + idx * 28;
      const color = theme.wafflePalette[idx % theme.wafflePalette.length];
      const delay = (0.55 + idx * 0.14).toFixed(2);
      const shortName =
        l.name === 'Jupyter Notebook'
          ? 'Jupyter'
          : l.name.length > 12
            ? `${l.name.slice(0, 11)}…`
            : l.name;
      return `
  <g class="legend-row" style="animation-delay:${delay}s">
    <rect x="650" y="${y - 9}" width="10" height="10" rx="2.2" fill="${color}"/>
    <text class="lang-name" x="668" y="${y}">${esc(shortName)}</text>
    <text class="lang-pct" x="816" y="${y}" text-anchor="end">${esc(l.percent)}%</text>
  </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="GitHub Stats and Languages">
  <style><![CDATA[
    .title {
      font-family: ${FONT_MONO};
      font-size: 16px;
      font-weight: 700;
      fill: ${theme.text};
    }
    .subtitle {
      font-family: ${FONT_MONO};
      font-size: 13px;
      fill: ${theme.muted};
    }
    .bar-seg {
      opacity: 0;
      animation: segAppend 0.3s ease-out forwards;
    }
    .metric-val {
      font-family: ${FONT_MONO};
      font-size: 15px;
      font-weight: 700;
      fill: ${theme.text};
      opacity: 0;
      animation: fadeUp 0.35s ease-out forwards;
    }
    .metric-lbl {
      font-family: ${FONT_MONO};
      font-size: 12px;
      fill: ${theme.muted};
    }
    .waffle-cell {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
      animation: tileFlip 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .legend-row {
      opacity: 0;
      animation: fadeUp 0.4s ease-out forwards;
    }
    .lang-name {
      font-family: ${FONT_MONO};
      font-size: 12.5px;
      font-weight: 700;
      fill: ${theme.text};
    }
    .lang-pct {
      font-family: ${FONT_MONO};
      font-size: 12.5px;
      fill: ${theme.muted};
    }
    @keyframes segAppend {
      0% { opacity: 0; transform: translateY(5px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeUp {
      0% { opacity: 0; transform: translateY(4px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes tileFlip {
      0% { opacity: 0; transform: scaleY(0); }
      100% { opacity: 1; transform: scaleY(1); }
    }
  ]]></style>

  <rect x="0" y="0" width="${width}" height="${height}" rx="16" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>

  <!-- Left Header -->
  <rect x="34" y="29" width="11" height="11" rx="2.5" fill="${theme.accent}"/>
  <text class="title" x="55" y="40">stats</text>
  <text class="subtitle" x="118" y="40">log scale</text>

  <!-- Right Header -->
  <rect x="500" y="29" width="11" height="11" rx="2.5" fill="${theme.accent}"/>
  <text class="title" x="521" y="40">languages</text>

  <!-- Stacked Bars -->
  ${barsSvg}

  <!-- 10x10 Waffle Chart -->
  <g id="waffle">
    ${waffleSvg}
  </g>

  <!-- Language Legend -->
  ${legendSvg}
</svg>`;
}
