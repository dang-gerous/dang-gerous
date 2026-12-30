import { FONT_MONO, esc, truncate } from './theme.mjs';

export function renderAboutCard(data, theme) {
  const width = 850;
  const commits = [...(data.about?.commits || [])].slice(0, 3);
  commits.push({
    hash: 'c4e3838',
    message:
      data.about?.initMessage ||
      `init: ${data.hero?.role || 'Developer'}, ${data.hero?.location || 'Earth'}`,
    date: data.about?.since || 'since 2021',
  });

  const rowStartY = 86;
  const rowStep = 36;
  const height = rowStartY + commits.length * rowStep + 18;
  const lineX = 42;
  const lineTopY = rowStartY;
  const lineBottomY = rowStartY + (commits.length - 1) * rowStep;
  const lineLen = Math.max(lineBottomY - lineTopY, 1);

  const rowsSvg = commits
    .map((c, idx) => {
      const y = rowStartY + idx * rowStep;
      const delay = (0.3 + idx * 0.28).toFixed(2);
      const isHead = idx === 0;
      const node = isHead
        ? `<rect class="node-pop" x="${lineX - 6.5}" y="${y - 6.5}" width="13" height="13" rx="3" fill="${theme.bg}" stroke="${theme.accent}" stroke-width="2.4" style="animation-delay:${delay}s"/>`
        : `<rect class="node-pop" x="${lineX - 6.5}" y="${y - 6.5}" width="13" height="13" rx="3" fill="${theme.accent}" style="animation-delay:${delay}s"/>`;

      const branchText = c.branch ? `(${c.branch})` : '';
      const msgMax = c.branch ? 44 : 58;
      const msgX = c.branch ? 255 : 138;

      return `
  <g class="commit-row" style="animation-delay:${delay}s">
    ${node}
    <text class="hash" x="72" y="${y + 4.5}">${esc(c.hash || 'a1b2c3d')}</text>
    ${branchText ? `<text class="branch" x="138" y="${y + 4.5}">${esc(branchText)}</text>` : ''}
    <text class="msg" x="${msgX}" y="${y + 4.5}">${esc(truncate(c.message, msgMax))}</text>
    <text class="date" x="812" y="${y + 4.5}" text-anchor="end">${esc(c.date || '')}</text>
  </g>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="About git log graph">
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
      animation: typeCmd 0.7s steps(18, end) 0.15s forwards;
    }
    .spine {
      stroke: ${theme.accent};
      stroke-width: 2.2;
      stroke-dasharray: ${lineLen};
      stroke-dashoffset: ${lineLen};
      animation: drawSpine 0.9s ease-out 0.25s forwards;
    }
    .commit-row {
      opacity: 0;
      animation: appendRow 0.45s ease-out forwards;
    }
    .node-pop {
      transform-box: fill-box;
      transform-origin: center;
      animation: flipNode 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .hash {
      font-family: ${FONT_MONO};
      font-size: 13px;
      fill: ${theme.muted};
    }
    .branch {
      font-family: ${FONT_MONO};
      font-size: 13px;
      font-weight: 700;
      fill: ${theme.accentBright};
    }
    .msg {
      font-family: ${FONT_MONO};
      font-size: 13.5px;
      font-weight: 700;
      fill: ${theme.text};
    }
    .date {
      font-family: ${FONT_MONO};
      font-size: 12.5px;
      fill: ${theme.muted};
    }
    @keyframes typeCmd {
      0% { clip-path: inset(0 100% 0 0); }
      100% { clip-path: inset(0 0 0 0); }
    }
    @keyframes drawSpine {
      to { stroke-dashoffset: 0; }
    }
    @keyframes appendRow {
      0% { opacity: 0; transform: translateX(-10px); }
      100% { opacity: 1; transform: translateX(0); }
    }
    @keyframes flipNode {
      0% { transform: scaleY(0); }
      100% { transform: scaleY(1); }
    }
  ]]></style>

  <rect x="0" y="0" width="${width}" height="${height}" rx="16" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>

  <!-- Header -->
  <rect x="34" y="29" width="11" height="11" rx="2.5" fill="${theme.accent}"/>
  <text class="title" x="55" y="40">about</text>
  <text class="cmd" x="118" y="40">git log --graph</text>

  <!-- Vertical Git Spine -->
  <line class="spine" x1="${lineX}" y1="${lineTopY}" x2="${lineX}" y2="${lineBottomY}"/>

  <!-- Commit Rows -->
  ${rowsSvg}
</svg>`;
}
