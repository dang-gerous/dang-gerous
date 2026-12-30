import { FONT_MONO, esc, formatComma } from './theme.mjs';

function buildDeterministicHeatmap(weeks = 32, seed = 42) {
  const grid = [];
  let s = seed;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };

  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const r = rand();
      // Bias towards realistic weekday activity with bursts
      const boost = w > weeks - 6 ? 0.15 : 0;
      const v = r + boost;
      let level = 0;
      if (v > 0.88) level = 4;
      else if (v > 0.72) level = 3;
      else if (v > 0.52) level = 2;
      else if (v > 0.34) level = 1;
      col.push(level);
    }
    grid.push(col);
  }
  return grid;
}

export function renderActivityCard(data, theme) {
  const width = 850;
  const height = 205;

  const stats = data.stats || {};
  const totalContributions = stats.totalContributions ?? 1420;
  const currentStreak = stats.currentStreak ?? 14;
  const longestStreak = stats.longestStreak ?? 47;
  const heatmap =
    Array.isArray(stats.heatmap) && stats.heatmap.length > 0
      ? stats.heatmap.slice(-34)
      : buildDeterministicHeatmap(34, totalContributions || 1420);

  const startX = 34;
  const startY = 66;
  const cell = 12;
  const gap = 3.5;
  const step = cell + gap;

  const gridCells = [];
  heatmap.forEach((week, wIdx) => {
    week.forEach((level, dIdx) => {
      const x = (startX + wIdx * step).toFixed(1);
      const y = (startY + dIdx * step).toFixed(1);
      const fill = theme.heatLevels[Math.max(0, Math.min(4, level))];
      const delay = (0.15 + wIdx * 0.028 + dIdx * 0.01).toFixed(3);
      gridCells.push(
        `<rect class="heat-cell" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.2" fill="${fill}" style="animation-delay:${delay}s"/>`
      );
    });
  });

  const rightX = 640;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Contribution Activity and Streaks">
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
      animation: typeCmd 0.7s steps(18, end) 0.1s forwards;
    }
    .heat-cell {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
      animation: flipCell 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .stat-block {
      opacity: 0;
      animation: appendIn 0.45s ease-out forwards;
    }
    .stat-big {
      font-family: ${FONT_MONO};
      font-size: 18px;
      font-weight: 700;
      fill: ${theme.text};
    }
    .stat-sub {
      font-family: ${FONT_MONO};
      font-size: 11.5px;
      fill: ${theme.muted};
    }
    .stat-muted {
      font-family: ${FONT_MONO};
      font-size: 11.5px;
      fill: ${theme.dim};
    }
    @keyframes typeCmd {
      0% { clip-path: inset(0 100% 0 0); }
      100% { clip-path: inset(0 0 0 0); }
    }
    @keyframes flipCell {
      0% { opacity: 0; transform: scaleY(0); }
      100% { opacity: 1; transform: scaleY(1); }
    }
    @keyframes appendIn {
      0% { opacity: 0; transform: translateX(8px); }
      100% { opacity: 1; transform: translateX(0); }
    }
  ]]></style>

  <rect x="0" y="0" width="${width}" height="${height}" rx="16" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>

  <!-- Header -->
  <rect x="34" y="29" width="11" height="11" rx="2.5" fill="${theme.accent}"/>
  <text class="title" x="55" y="40">activity</text>
  <text class="cmd" x="148" y="40">git shortlog -sn</text>

  <!-- Contribution Heatmap -->
  <g id="heatmap">
    ${gridCells.join('\n    ')}
  </g>

  <!-- Right Streak Summary -->
  <g class="stat-block" style="animation-delay:0.45s">
    <text class="stat-muted" x="${rightX}" y="52">${esc(formatComma(totalContributions))} in the last year</text>
  </g>

  <g class="stat-block" style="animation-delay:0.65s">
    <rect x="${rightX - 24}" y="82" width="11" height="11" rx="2.5" fill="none" stroke="${theme.accent}" stroke-width="2"/>
    <text class="stat-big" x="${rightX}" y="94">${esc(currentStreak)} days</text>
    <text class="stat-sub" x="${rightX}" y="111">current streak</text>
  </g>

  <g class="stat-block" style="animation-delay:0.85s">
    <text class="stat-big" x="${rightX}" y="150">${esc(longestStreak)} days</text>
    <text class="stat-sub" x="${rightX}" y="167">longest streak</text>
  </g>
</svg>`;
}
