import { FONT_MONO, esc, formatNum, truncate } from './theme.mjs';

function wrapText(str = '', maxChars = 44, maxLines = 2) {
  const full = String(str || 'No description yet.').trim();
  const words = full.split(/\s+/);
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const next = current ? `${current} ${w}` : w;
    if (next.length <= maxChars) {
      current = next;
    } else {
      if (lines.length === maxLines - 1) {
        // Last line: append remaining text and truncate cleanly with ellipsis
        const rest = current ? `${current} ${words.slice(i).join(' ')}` : words.slice(i).join(' ');
        lines.push(truncate(rest, maxChars));
        current = '';
        break;
      }
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(truncate(current, maxChars));
  }
  return lines;
}

export function renderProjectsHeader(theme) {
  const width = 850;
  const height = 56;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Projects header">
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
      animation: typeCmd 0.65s steps(14, end) 0.1s forwards;
    }
    @keyframes typeCmd {
      0% { clip-path: inset(0 100% 0 0); }
      100% { clip-path: inset(0 0 0 0); }
    }
  ]]></style>
  <rect x="0" y="0" width="${width}" height="${height}" rx="14" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>
  <rect x="28" y="22.5" width="11" height="11" rx="2.5" fill="${theme.accent}"/>
  <text class="title" x="49" y="33.5">projects</text>
  <text class="cmd" x="138" y="33.5">gh repo list</text>
</svg>`;
}

export function renderProjectCard(project, index, theme) {
  const width = 415;
  const height = 148;
  const baseDelay = index * 0.15;
  const descLines = wrapText(project.description, 44, 2);

  // 4 small status squares in top-right corner
  const dots = [0, 1, 2, 3]
    .map((d) => {
      const x = 342 + d * 12;
      const fill = d < 2 ? theme.accentBright : d === 2 ? theme.accent : theme.accentDark;
      const delay = (baseDelay + 0.15 + d * 0.08).toFixed(2);
      return `<rect class="dot-flip" x="${x}" y="24" width="8.5" height="8.5" rx="2" fill="${fill}" style="animation-delay:${delay}s"/>`;
    })
    .join('\n  ');

  const descSvg = descLines
    .map(
      (line, lIdx) =>
        `<text class="desc" x="26" y="${70 + lIdx * 18}" style="animation-delay:${(baseDelay + 0.35 + lIdx * 0.12).toFixed(2)}s">${esc(line)}</text>`
    )
    .join('\n  ');

  const hasLang = Boolean(project.language);
  const starX = hasLang ? 26 + 18 + project.language.length * 7.8 + 14 : 26;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(project.name)}">
  <style><![CDATA[
    .repo-name {
      font-family: ${FONT_MONO};
      font-size: 15.5px;
      font-weight: 700;
      fill: ${theme.text};
      clip-path: inset(0 100% 0 0);
      animation: appendText 0.55s steps(20, end) ${(baseDelay + 0.15).toFixed(2)}s forwards;
    }
    .desc {
      font-family: ${FONT_MONO};
      font-size: 12px;
      fill: ${theme.muted};
      opacity: 0;
      animation: appendFade 0.45s ease-out forwards;
    }
    .meta {
      opacity: 0;
      animation: appendFade 0.45s ease-out ${(baseDelay + 0.55).toFixed(2)}s forwards;
    }
    .meta-txt {
      font-family: ${FONT_MONO};
      font-size: 12px;
      font-weight: 700;
      fill: ${theme.text};
    }
    .dot-flip {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
      animation: dotFlip 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    @keyframes appendText {
      0% { clip-path: inset(0 100% 0 0); }
      100% { clip-path: inset(0 0 0 0); }
    }
    @keyframes appendFade {
      0% { opacity: 0; transform: translateY(5px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes dotFlip {
      0% { opacity: 0; transform: scaleY(0); }
      100% { opacity: 1; transform: scaleY(1); }
    }
  ]]></style>

  <rect x="0" y="0" width="${width}" height="${height}" rx="14" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>

  ${dots}

  <text class="repo-name" x="26" y="37">${esc(truncate(project.name, 26))}</text>
  ${descSvg}

  <g class="meta">
    ${
      hasLang
        ? `<circle cx="31" cy="121" r="4.5" fill="${theme.accent}"/>
    <text class="meta-txt" x="43" y="125">${esc(project.language)}</text>`
        : ''
    }
    <text class="meta-txt" x="${starX.toFixed(0)}" y="125">★ ${esc(formatNum(project.stars))}</text>
  </g>
</svg>`;
}

export function renderLinkButton(link, index, theme) {
  const width = 220;
  const height = 68;
  const iconKind = link.icon || link.id;
  const isGithub = iconKind === 'github';
  const isLinkedin = iconKind === 'linkedin';

  const iconSvg = isLinkedin
    ? `<g transform="translate(48, 22)">
        <rect x="0" y="0" width="23" height="23" rx="4.5" fill="#0A66C2"/>
        <circle cx="6.5" cy="6.8" r="1.5" fill="#FFFFFF"/>
        <rect x="5.2" y="9.8" width="2.6" height="8.2" rx="0.6" fill="#FFFFFF"/>
        <path d="M10.2 9.8 h2.5 v1.2 c0.5 -0.8 1.4 -1.4 2.7 -1.4 c2.1 0 3.1 1.3 3.1 3.5 v4.9 h-2.6 v-4.3 c0 -1.2 -0.5 -1.9 -1.5 -1.9 c-1.1 0 -1.6 0.8 -1.6 1.9 v4.3 h-2.6 z" fill="#FFFFFF"/>
      </g>`
    : isGithub
      ? `<g transform="translate(52, 22) scale(0.95)">
        <path fill="${theme.text}" fill-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
      </g>`
      : `<g transform="translate(52, 22) scale(0.95)" fill="none" stroke="${theme.accentBright}" stroke-width="1.8">
        <circle cx="12" cy="12" r="9.5"/>
        <ellipse cx="12" cy="12" rx="4.2" ry="9.5"/>
        <line x1="2.5" y1="12" x2="21.5" y2="12"/>
        <path d="M4.5 7.5 Q12 9.5 19.5 7.5"/>
        <path d="M4.5 16.5 Q12 14.5 19.5 16.5"/>
      </g>`;

  // Segmented dashed red underline that flips in a wave
  const dashes = [0, 1, 2, 3, 4, 5, 6]
    .map((d) => {
      const x = 86 + d * 9;
      const delay = (index * 0.2 + d * 0.08).toFixed(2);
      const fill = d >= 5 ? theme.accentBright : theme.accent;
      return `<rect class="dash" x="${x}" y="47" width="6.5" height="3.2" rx="1" fill="${fill}" style="animation-delay:${delay}s"/>`;
    })
    .join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(link.label)}">
  <style><![CDATA[
    .lbl {
      font-family: ${FONT_MONO};
      font-size: 16px;
      font-weight: 700;
      fill: ${theme.text};
    }
    .dash {
      transform-box: fill-box;
      transform-origin: center;
      animation: dashFlip 2.8s ease-in-out infinite;
    }
    @keyframes dashFlip {
      0%, 70%, 100% { transform: scaleY(1); opacity: 1; }
      85% { transform: scaleY(0.15); opacity: 0.4; }
    }
  ]]></style>
  <rect x="0" y="0" width="${width}" height="${height}" rx="14" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>
  ${iconSvg}
  <text class="lbl" x="86" y="38">${esc(link.label)}</text>
  ${dashes}
</svg>`;
}

export function renderFooterCard(data, theme) {
  const width = 850;
  const height = 128;
  const command = data.footer?.command || 'open https://dangcua.tech';
  const subtitle = data.footer?.subtitle || 'Connecting to dangcua.tech — 200 OK';
  const status = data.footer?.status || 'dangcua.tech';

  // 42 segmented progress blocks appending one by one
  const totalBlocks = 42;
  const blockW = 10.5;
  const blockGap = 3.2;
  const startX = 32;
  const blocks = [];

  for (let i = 0; i < totalBlocks; i++) {
    const x = (startX + i * (blockW + blockGap)).toFixed(1);
    const fill = i >= totalBlocks - 8 ? theme.accentBright : theme.accent;
    const delay = (0.75 + i * 0.035).toFixed(3);
    blocks.push(
      `<rect class="prog-block" x="${x}" y="84" width="${blockW}" height="${blockW}" rx="2" fill="${fill}" style="animation-delay:${delay}s"/>`
    );
  }

  const statusX = (startX + totalBlocks * (blockW + blockGap) + 16).toFixed(1);
  const statusDelay = (0.75 + totalBlocks * 0.035 + 0.1).toFixed(2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Website footer ${esc(status)}">
  <style><![CDATA[
    .prompt {
      font-family: ${FONT_MONO};
      font-size: 16px;
      font-weight: 700;
      fill: ${theme.accent};
    }
    .cmd {
      font-family: ${FONT_MONO};
      font-size: 16px;
      font-weight: 700;
      fill: ${theme.text};
      clip-path: inset(0 100% 0 0);
      animation: typeCmd 0.7s steps(28, end) 0.1s forwards;
    }
    .writing {
      font-family: ${FONT_MONO};
      font-size: 13px;
      fill: ${theme.muted};
      opacity: 0;
      animation: fadeIn 0.35s ease-out 0.6s forwards;
    }
    .prog-block {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
      animation: blockAppend 0.25s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .status {
      font-family: ${FONT_MONO};
      font-size: 14px;
      font-weight: 700;
      fill: ${theme.accentBright};
      opacity: 0;
      animation: fadeIn 0.4s ease-out ${statusDelay}s forwards;
    }
    @keyframes typeCmd {
      0% { clip-path: inset(0 100% 0 0); }
      100% { clip-path: inset(0 0 0 0); }
    }
    @keyframes fadeIn {
      0% { opacity: 0; }
      100% { opacity: 1; }
    }
    @keyframes blockAppend {
      0% { opacity: 0; transform: scaleY(0); }
      100% { opacity: 1; transform: scaleY(1); }
    }
  ]]></style>

  <rect x="0" y="0" width="${width}" height="${height}" rx="16" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>

  <text class="prompt" x="32" y="42">$</text>
  <text class="cmd" x="52" y="42">${esc(command)}</text>
  <text class="writing" x="32" y="68">${esc(subtitle)}</text>

  <g id="progress">
    ${blocks.join('\n    ')}
  </g>
  <text class="status" x="${statusX}" y="94">${esc(status)}</text>
</svg>`;
}
