import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getTheme } from './cards/theme.mjs';
import { renderHeroCard } from './cards/hero.mjs';
import { renderAboutCard } from './cards/about.mjs';
import { renderStackCard } from './cards/stack.mjs';
import { renderStatsCard } from './cards/stats.mjs';
import { renderActivityCard } from './cards/activity.mjs';
import {
  renderFooterCard,
  renderLinkButton,
  renderProjectCard,
  renderProjectsHeader,
} from './cards/projects-and-footer.mjs';
import { loadProfileData } from './fetch-github.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const assetsDir = path.join(rootDir, 'assets');

function buildReadme(data) {
  const projects = (data.projects || []).slice(0, 4);
  const links = data.links || [];

  const projectCell = (idx) => {
    const p = projects[idx];
    if (!p) return '';
    return `<a href="${p.url || '#'}"><img src="./assets/project-${idx + 1}.svg" alt="${p.name}" width="415" /></a>`;
  };

  const linksRow = links
    .map(
      (l) =>
        `<a href="${l.url || '#'}"><img src="./assets/link-${l.id}.svg" alt="${l.label}" width="220" /></a>`
    )
    .join('&nbsp;&nbsp;&nbsp;&nbsp;\n  ');

  return `<div align="center">

<img src="./assets/hero.svg" alt="Hero Profile Card" width="850" />

<br />

<img src="./assets/about.svg" alt="About Git Log Graph" width="850" />

<br />

<img src="./assets/stack.svg" alt="Tech Stack" width="850" />

<br />

<img src="./assets/stats.svg" alt="GitHub Stats & Languages" width="850" />

<br />

<img src="./assets/activity.svg" alt="Contribution Activity & Streaks" width="850" />

<br />

<img src="./assets/projects-header.svg" alt="Projects Header" width="850" />

<table>
  <tr>
    <td align="center" width="425" style="border:none;">
      ${projectCell(0)}
    </td>
    <td align="center" width="425" style="border:none;">
      ${projectCell(1)}
    </td>
  </tr>
  <tr>
    <td align="center" width="425" style="border:none;">
      ${projectCell(2)}
    </td>
    <td align="center" width="425" style="border:none;">
      ${projectCell(3)}
    </td>
  </tr>
</table>

<p align="center">
  ${linksRow}
</p>

<img src="./assets/footer.svg" alt="Git Push Footer" width="850" />

</div>
`;
}

function buildPreviewHtml(data) {
  const projects = (data.projects || []).slice(0, 4);
  const links = data.links || [];

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>GitHub README Profile Cards — Live Preview</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 36px 20px 64px;
      background: #ffffff;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, monospace;
      color: #111;
      display: flex;
      flex-direction: column;
      align-items: center;
      transition: background 0.2s ease, color 0.2s ease;
    }
    body.dark {
      background: #0d1117;
      color: #e6edf3;
    }
    .toolbar {
      position: sticky;
      top: 16px;
      z-index: 10;
      display: flex;
      gap: 10px;
      margin-bottom: 28px;
      padding: 8px 14px;
      border-radius: 999px;
      background: rgba(13, 7, 7, 0.92);
      border: 1px solid #2e1919;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    }
    .toolbar button {
      background: #1b0f0f;
      color: #f5f0f0;
      border: 1px solid #3d1d1d;
      border-radius: 999px;
      padding: 7px 14px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .toolbar button:hover {
      border-color: #e51919;
      color: #ff6b6b;
    }
    .stack {
      width: 100%;
      max-width: 850px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .stack img {
      display: block;
      width: 100%;
      height: auto;
    }
    .projects-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
    }
    .links-row {
      display: flex;
      justify-content: center;
      gap: 28px;
      margin: 6px 0;
    }
    .links-row img {
      width: 220px;
    }
    @media (max-width: 680px) {
      .projects-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <button id="replay">↻ Replay Flip &amp; Append Animations</button>
    <button id="theme-toggle">◐ Toggle GitHub Light / Dark</button>
  </div>

  <main class="stack" id="cards">
    <img data-src="./assets/hero.svg" src="./assets/hero.svg" alt="Hero" />
    <img data-src="./assets/about.svg" src="./assets/about.svg" alt="About" />
    <img data-src="./assets/stack.svg" src="./assets/stack.svg" alt="Stack" />
    <img data-src="./assets/stats.svg" src="./assets/stats.svg" alt="Stats" />
    <img data-src="./assets/activity.svg" src="./assets/activity.svg" alt="Activity" />
    <img data-src="./assets/projects-header.svg" src="./assets/projects-header.svg" alt="Projects Header" />
    <div class="projects-grid">
      ${projects
        .map(
          (p, i) =>
            `<a href="${p.url || '#'}" target="_blank" rel="noreferrer"><img data-src="./assets/project-${i + 1}.svg" src="./assets/project-${i + 1}.svg" alt="${p.name}" /></a>`
        )
        .join('\n      ')}
    </div>
    <div class="links-row">
      ${links
        .map(
          (l) =>
            `<a href="${l.url || '#'}" target="_blank" rel="noreferrer"><img data-src="./assets/link-${l.id}.svg" src="./assets/link-${l.id}.svg" alt="${l.label}" /></a>`
        )
        .join('\n      ')}
    </div>
    <img data-src="./assets/footer.svg" src="./assets/footer.svg" alt="Footer" />
  </main>

  <script>
    document.getElementById('replay').addEventListener('click', () => {
      const bust = Date.now();
      document.querySelectorAll('#cards img[data-src]').forEach((img) => {
        img.src = img.dataset.src + '?t=' + bust;
      });
    });
    document.getElementById('theme-toggle').addEventListener('click', () => {
      document.body.classList.toggle('dark');
    });
  </script>
</body>
</html>`;
}

async function main() {
  const configPath = path.join(rootDir, 'config.json');
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const theme = getTheme(process.env.CARD_THEME || config.theme);

  fs.mkdirSync(assetsDir, { recursive: true });

  const data = await loadProfileData(config);
  console.log(`[info] Loaded profile data from: ${data.source}`);

  const files = {
    'hero.svg': renderHeroCard(data, theme),
    'about.svg': renderAboutCard(data, theme),
    'stack.svg': renderStackCard(data, theme),
    'stats.svg': renderStatsCard(data, theme),
    'activity.svg': renderActivityCard(data, theme),
    'projects-header.svg': renderProjectsHeader(theme),
    'footer.svg': renderFooterCard(data, theme),
  };

  (data.projects || []).slice(0, 4).forEach((proj, idx) => {
    files[`project-${idx + 1}.svg`] = renderProjectCard(proj, idx, theme);
  });

  (data.links || []).forEach((link, idx) => {
    files[`link-${link.id}.svg`] = renderLinkButton(link, idx, theme);
  });

  for (const [name, svg] of Object.entries(files)) {
    fs.writeFileSync(path.join(assetsDir, name), svg, 'utf8');
  }

  fs.writeFileSync(path.join(rootDir, 'README.md'), buildReadme(data), 'utf8');
  fs.writeFileSync(path.join(rootDir, 'preview.html'), buildPreviewHtml(data), 'utf8');

  console.log(`[done] Generated ${Object.keys(files).length} animated SVG cards + README.md + preview.html`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
