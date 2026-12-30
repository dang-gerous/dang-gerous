#!/usr/bin/env node
/**
 * Self-hosted Metro-themed GitHub Profile SVG generator.
 * Zero external dependencies — runs on Node.js 20+ using built-in fetch.
 *
 * Usage:
 *   GITHUB_TOKEN=ghp_... node scripts/generate.mjs
 *   (or locally with authenticated `gh` CLI)
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = join(__dirname, "..");
const ASSETS_DIR = join(ROOT_DIR, "assets");
const USERNAME = process.env.GITHUB_USERNAME || "dang-gerous";

const FONT_SANS =
  "-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',sans-serif";
const FONT_MONO =
  "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,monospace";

const GRAPHQL_QUERY = `
query($login: String!) {
  user(login: $login) {
    name
    login
    bio
    location
    avatarUrl(size: 256)
    followers { totalCount }
    repositories(
      first: 50
      ownerAffiliations: OWNER
      isFork: false
      privacy: PUBLIC
      orderBy: { field: PUSHED_AT, direction: DESC }
    ) {
      totalCount
      nodes {
        name
        description
        url
        stargazerCount
        forkCount
        pushedAt
        primaryLanguage { name color }
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node { name color }
          }
        }
      }
    }
    pinnedItems(first: 2, types: REPOSITORY) {
      nodes {
        ... on Repository {
          name
          description
          url
          stargazerCount
          forkCount
          primaryLanguage { name color }
        }
      }
    }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
  }
}
`;

// Fallback colors for common languages
const LANG_COLORS = {
  "Jupyter Notebook": "#DA5B0B",
  TypeScript: "#3178c6",
  "C++": "#f34b7d",
  JavaScript: "#f1e05a",
  CSS: "#663399",
  HTML: "#e34c26",
  Python: "#3572A5",
  Shell: "#89e051",
  Java: "#b07219",
  Go: "#00ADD8",
  Rust: "#dea584",
  C: "#555555",
  "C#": "#178600",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
};

// 24x24 icon paths for common languages
const LANG_ICONS = {
  "Jupyter Notebook": {
    id: "lg-jupyter",
    path: "M7.157 22.201A1.784 1.799 0 0 1 5.374 24a1.784 1.799 0 0 1-1.784-1.799 1.784 1.799 0 0 1 1.784-1.799 1.784 1.799 0 0 1 1.783 1.799zM20.582 1.427a1.415 1.427 0 0 1-1.415 1.428 1.415 1.427 0 0 1-1.416-1.428A1.415 1.427 0 0 1 19.167 0a1.415 1.427 0 0 1 1.415 1.427zM4.992 3.336A1.047 1.056 0 0 1 3.946 4.39a1.047 1.056 0 0 1-1.047-1.055A1.047 1.056 0 0 1 3.946 2.28a1.047 1.056 0 0 1 1.046 1.056zm7.336 1.517c3.769 0 7.06 1.38 8.768 3.424a9.363 9.363 0 0 0-3.393-4.547 9.238 9.238 0 0 0-5.377-1.728A9.238 9.238 0 0 0 6.95 3.73a9.363 9.363 0 0 0-3.394 4.547c1.713-2.04 5.004-3.424 8.772-3.424zm.001 13.295c-3.768 0-7.06-1.381-8.768-3.425a9.363 9.363 0 0 0 3.394 4.547A9.238 9.238 0 0 0 12.33 21a9.238 9.238 0 0 0 5.377-1.729 9.363 9.363 0 0 0 3.393-4.547c-1.712 2.044-5.003 3.425-8.772 3.425Z",
  },
  TypeScript: {
    id: "lg-typescript",
    path: "M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z",
  },
  "C++": {
    id: "lg-cplusplus",
    path: "M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z",
  },
  JavaScript: {
    id: "lg-javascript",
    path: "M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z",
  },
  CSS: {
    id: "lg-css3",
    path: "M1.5 0h21l-1.91 21.563L11.977 24l-8.565-2.438L1.5 0zm17.09 4.413L5.41 4.41l.213 2.622 10.125.002-.255 2.716h-6.64l.24 2.573h6.182l-.366 3.523-2.91.804-2.956-.81-.188-2.11h-2.61l.29 3.855L12 19.288l5.373-1.53L18.59 4.414z",
  },
  HTML: {
    id: "lg-html5",
    path: "M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z",
  },
  Python: {
    id: "lg-python",
    path: "M11.914 0C5.82 0 6.2 2.656 6.2 2.656l.007 2.752h5.814v.826H3.9S0 5.789 0 11.969c0 6.18 3.403 5.96 3.403 5.96h2.032v-2.867s-.109-3.42 3.35-3.42h5.766s3.24.052 3.24-3.148V3.202S18.28 0 11.914 0zM8.708 1.85c.578 0 1.046.47 1.046 1.052 0 .581-.468 1.051-1.046 1.051-.579 0-1.046-.47-1.046-1.051 0-.582.467-1.052 1.046-1.052zm3.378 22.15c6.094 0 5.714-2.656 5.714-2.656l-.007-2.752h-5.814v-.826h8.121S24 18.211 24 12.031c0-6.18-3.403-5.96-3.403-5.96h-2.032v2.867s.109 3.42-3.35 3.42H9.449s-3.24-.052-3.24 3.148v5.292S5.72 24 12.086 24zm3.206-1.85c-.578 0-1.046-.47-1.046-1.052 0-.581.468-1.051 1.046-1.051.579 0 1.046.47 1.046 1.051 0 .582-.467 1.052-1.046 1.052z",
  },
  Shell: {
    id: "lg-shell",
    path: "M2 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h20a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H2zm3.7 4.3 4 3.7-4 3.7-1.4-1.4L6.8 12 4.3 9.7l1.4-1.4zM12 15h6v2h-6v-2z",
  },
  _default: {
    id: "lg-code",
    path: "M8.7 16.7 4 12l4.7-4.7 1.4 1.4L6.8 12l3.3 3.3-1.4 1.4zm6.6 0-1.4-1.4 3.3-3.3-3.3-3.3 1.4-1.4L20 12l-4.7 4.7z",
  },
};

const THEMES = {
  dark: {
    bg: "#11161d",
    canvasBg: "#0d1117",
    border: "#262c36",
    text: "#f0f6fc",
    muted: "#9198a1",
    track: "#3d444d",
    green: "#3fb950",
    emptyCell: "#151b23",
  },
  light: {
    bg: "#ffffff",
    canvasBg: "#ffffff",
    border: "#e4e8ec",
    text: "#1f2328",
    muted: "#59636e",
    track: "#d1d9e0",
    green: "#1a7f37",
    emptyCell: "#f6f8fa",
  },
};

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function truncate(str, max) {
  if (!str) return "";
  return str.length > max ? str.slice(0, max - 1) + "…" : str;
}

function wrapText(text, maxChars, maxLines = 2) {
  const words = (text || "").trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const w of words) {
    if (!current) {
      current = w;
    } else if ((current + " " + w).length <= maxChars) {
      current += " " + w;
    } else {
      lines.push(current);
      current = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current) {
    const restIdx = words.indexOf(current.split(" ")[0]);
    if (lines.length === maxLines - 1) {
      // Join remaining words if truncated
      const usedCount =
        lines.join(" ").split(/\s+/).filter(Boolean).length;
      const remainder = words.slice(usedCount).join(" ");
      lines.push(truncate(remainder, maxChars));
    } else {
      lines.push(current);
    }
  }
  return lines.slice(0, maxLines);
}

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  return (
    "#" +
    [r, g, b]
      .map((v) =>
        Math.max(0, Math.min(255, Math.round(v)))
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
  );
}

function mixHex(a, b, t) {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

function isLightColor(hex) {
  const [r, g, b] = hexToRgb(hex);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.72;
}

function getLangColor(name, apiColor, mode) {
  let c = apiColor || LANG_COLORS[name] || "#3178c6";
  if (mode === "dark" && name === "CSS") return "#ab8fc7";
  if (mode === "light" && name === "JavaScript") return "#9d923b";
  return c;
}

function getLangIcon(name) {
  return LANG_ICONS[name] || LANG_ICONS._default;
}

function buildSymbolDefs(langNames) {
  const seen = new Set();
  const defs = [];
  for (const name of langNames) {
    const icon = getLangIcon(name);
    if (seen.has(icon.id)) continue;
    seen.add(icon.id);
    defs.push(
      `<symbol id="${icon.id}" viewBox="0 0 24 24"><path d="${icon.path}"/></symbol>`
    );
  }
  return defs.length ? `<defs>${defs.join("")}</defs>` : "";
}

async function fetchGitHubData(username) {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "metro-profile-generator",
      },
      body: JSON.stringify({
        query: GRAPHQL_QUERY,
        variables: { login: username },
      }),
    });
    if (!res.ok) {
      throw new Error(`GitHub GraphQL error: ${res.status} ${await res.text()}`);
    }
    const json = await res.json();
    if (json.errors) {
      throw new Error(`GitHub GraphQL errors: ${JSON.stringify(json.errors)}`);
    }
    return json.data.user;
  }

  // Local fallback using pre-authenticated `gh` CLI
  const out = execFileSync(
    "gh",
    ["api", "graphql", "-f", `query=${GRAPHQL_QUERY}`, "-f", `login=${username}`],
    { encoding: "utf8", maxBuffer: 10 * 1024 * 1024 }
  );
  const json = JSON.parse(out);
  if (json.errors) {
    throw new Error(`GitHub GraphQL errors: ${JSON.stringify(json.errors)}`);
  }
  return json.data.user;
}

async function fetchAvatarDataUri(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") || "image/jpeg";
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${ct.split(";")[0]};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

function computeLanguageStats(repos) {
  const totals = new Map();
  const colors = new Map();
  for (const repo of repos) {
    for (const edge of repo.languages?.edges || []) {
      const name = edge.node.name;
      totals.set(name, (totals.get(name) || 0) + edge.size);
      if (edge.node.color) colors.set(name, edge.node.color);
    }
  }
  const grandTotal = [...totals.values()].reduce((a, b) => a + b, 0) || 1;
  return [...totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, size]) => ({
      name,
      size,
      pct: Math.max(1, Math.round((size / grandTotal) * 100)),
      color: colors.get(name) || LANG_COLORS[name] || "#3178c6",
    }));
}

function computeStreaks(weeks) {
  const days = weeks.flatMap((w) => w.contributionDays);
  let longest = 0;
  let run = 0;
  for (const d of days) {
    if (d.contributionCount > 0) {
      run++;
      if (run > longest) longest = run;
    } else {
      run = 0;
    }
  }

  // Current streak: count backwards from today (allow today to be 0 if yesterday > 0)
  let current = 0;
  let i = days.length - 1;
  if (i >= 0 && days[i].contributionCount === 0) i--;
  while (i >= 0 && days[i].contributionCount > 0) {
    current++;
    i--;
  }
  return { current, longest };
}

/* -------------------------------------------------------------------------- */
/* 1. METRO MAP (880 x 500)                                                   */
/* -------------------------------------------------------------------------- */
function renderMetroMap(user, avatarUri, accent, mode) {
  const t = THEMES[mode];
  const nonProfileRepos = user.repositories.nodes.filter(
    (r) => r.name.toLowerCase() !== user.login.toLowerCase() && r.primaryLanguage
  );

  // Group repos by primary language
  const byLang = new Map();
  for (const repo of nonProfileRepos) {
    const lang = repo.primaryLanguage.name;
    if (!byLang.has(lang)) {
      byLang.set(lang, {
        name: lang,
        color: repo.primaryLanguage.color || LANG_COLORS[lang] || accent,
        repos: [],
      });
    }
    byLang.get(lang).repos.push(repo);
  }

  const lines = [...byLang.values()]
    .sort((a, b) => b.repos.length - a.repos.length)
    .slice(0, 4);

  // Predefined metro line tracks passing through hub (440, 270)
  const TRACKS = [
    {
      d: "M150,110 L280,110 L440,270 L481,230 L850,230",
      leftY: 110,
      leftRange: [175, 255],
      rightY: 230,
      rightRange: [560, 770],
      dur: 9,
      begin: 1.5,
    },
    {
      d: "M150,170 L340,170 L440,270 L561,150 L850,150",
      leftY: 170,
      leftRange: [200, 290],
      rightY: 150,
      rightRange: [610, 790],
      dur: 11,
      begin: 2.1,
    },
    {
      d: "M150,380 L330,380 L440,270 L561,390 L850,390",
      leftY: 380,
      leftRange: [200, 295],
      rightY: 390,
      rightRange: [610, 790],
      dur: 13,
      begin: 2.7,
    },
    {
      d: "M150,440 L270,440 L440,270 L490,320 L850,320",
      leftY: 440,
      leftRange: [185, 250],
      rightY: 320,
      rightRange: [560, 770],
      dur: 15,
      begin: 3.2,
    },
  ];

  const defs = buildSymbolDefs(lines.map((l) => l.name));
  const pathEls = [];
  const stopEls = [];

  lines.forEach((line, idx) => {
    const tr = TRACKS[idx];
    const color = getLangColor(line.name, line.color, mode);
    const icon = getLangIcon(line.name);
    const iconFill = isLightColor(color) ? "#1f2328" : "#ffffff";

    pathEls.push(
      `<path id="line${idx}" d="${tr.d}" fill="none" stroke="${color}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" class="draw" pathLength="1" style="animation-delay:${(idx * 0.25).toFixed(2)}s"/>`
    );

    // Distribute up to 5 stops across left (shorter) and right (wider) segments
    const stops = line.repos.slice(0, 5);
    const leftCount = stops.length === 1 ? 1 : Math.floor(stops.length / 2);
    const leftStops = stops.slice(0, leftCount);
    const rightStops = stops.slice(leftCount);

    const placeSegment = (segStops, range, y, startOrder) => {
      const [x0, x1] = range;
      const n = segStops.length;
      segStops.forEach((repo, j) => {
        const cx =
          n === 1 ? Math.round((x0 + x1) / 2) : Math.round(x0 + ((x1 - x0) * j) / (n - 1));
        const order = startOrder + j;
        const above = order % 2 === 0;
        const ty = above ? y - 16 : y + 26;
        const delay = (0.8 + idx * 0.2 + order * 0.08).toFixed(2);
        stopEls.push(
          `<circle cx="${cx}" cy="${y}" r="8" fill="${t.canvasBg}" stroke="${color}" stroke-width="4" class="pop" style="transform-origin:${cx}px ${y}px;animation-delay:${delay}s"/>` +
            `<text x="${cx}" y="${ty}" font-family="${FONT_SANS}" font-size="12" font-weight="600" fill="${t.text}" text-anchor="middle">${esc(truncate(repo.name, 15))}</text>`
        );
      });
    };

    placeSegment(leftStops, tr.leftRange, tr.leftY, 0);
    placeSegment(rightStops, tr.rightRange, tr.rightY, leftStops.length);

    // Left pill badge
    const label = truncate(line.name.toUpperCase(), 11);
    const pillW = Math.max(58, Math.round(label.length * 7.2 + 34));
    const pillX = 142 - pillW;
    const pillY = tr.leftY - 12;
    stopEls.push(
      `<rect x="${pillX}" y="${pillY}" width="${pillW}" height="24" rx="12" fill="${color}"/>` +
        `<use href="#${icon.id}" x="${pillX + 7}" y="${pillY + 5}" width="14" height="14" fill="${iconFill}"/>` +
        `<text x="${pillX + 27}" y="${pillY + 16}" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="${iconFill}">${esc(label)}</text>`
    );

    // Animated metro train
    stopEls.push(
      `<g class="train"><rect x="-14" y="-7" width="28" height="14" rx="5" fill="${t.text}" stroke="${color}" stroke-width="3"/>` +
        `<animateMotion dur="${tr.dur}s" begin="${tr.begin}s" repeatCount="indefinite" rotate="auto"><mpath href="#line${idx}" xlink:href="#line${idx}"/></animateMotion></g>`
    );
  });

  const handle = `@${user.login}`;
  const handleW = Math.max(96, Math.round(handle.length * 9 + 24));
  const hubImage = avatarUri
    ? `<defs><clipPath id="hub"><circle cx="440" cy="270" r="23.5"/></clipPath></defs>` +
      `<image href="${avatarUri}" x="416.5" y="246.5" width="47" height="47" preserveAspectRatio="xMidYMid slice" clip-path="url(#hub)"/>`
    : `<text x="440" y="275" font-family="${FONT_SANS}" font-size="16" font-weight="800" fill="${t.text}" text-anchor="middle">${esc((user.name || user.login).slice(0, 2).toUpperCase())}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="880" height="500" viewBox="0 0 880 500" role="img" aria-label="${esc(user.name || user.login)}'s repositories as a metro map, one line per language">
<style>.draw{stroke-dasharray:1;stroke-dashoffset:1;animation:draw 1.4s ease-out forwards}@keyframes draw{to{stroke-dashoffset:0}}.pop{transform:scale(0);animation:pop .4s ease-out forwards}@keyframes pop{to{transform:scale(1)}}.hubp{opacity:0;animation:hubp 2.6s ease-out 2s infinite}@keyframes hubp{from{opacity:.8;transform:scale(1)}to{opacity:0;transform:scale(1.9)}}@media (prefers-reduced-motion: reduce){.draw{stroke-dashoffset:0}.pop{transform:none}.train{display:none}*{animation:none!important}}</style>
${defs}
<text x="0" y="26" font-family="${FONT_MONO}" font-size="12" letter-spacing=".14em" fill="${t.green}">COMMIT METRO</text>
<text x="0" y="56" font-family="${FONT_SANS}" font-size="26" font-weight="700" letter-spacing="-.02em" fill="${t.text}">Every line is a language, every stop a project</text>
${pathEls.join("")}
${stopEls.join("")}
<circle cx="440" cy="270" r="32" fill="none" stroke="${t.green}" stroke-width="2" class="hubp" style="transform-origin:440px 270px"/>
<circle cx="440" cy="270" r="26" fill="${t.canvasBg}" stroke="${t.text}" stroke-width="5"/>
${hubImage}
<rect x="${440 - handleW / 2}" y="304" width="${handleW}" height="20" rx="10" fill="${t.canvasBg}"/>
<text x="440" y="318" font-family="${FONT_SANS}" font-size="14" font-weight="800" fill="${t.text}" text-anchor="middle">${esc(handle)}</text>
</svg>`;
}

/* -------------------------------------------------------------------------- */
/* 2. METRO ABOUT (880 x 230)                                                 */
/* -------------------------------------------------------------------------- */
function renderMetroAbout(user, avatarUri, accent, mode) {
  const t = THEMES[mode];
  const recentRepo = user.repositories.nodes.find(
    (r) => r.name.toLowerCase() !== user.login.toLowerCase()
  );
  const totalStars = user.repositories.nodes.reduce(
    (sum, r) => sum + (r.stargazerCount || 0),
    0
  );

  const cleanBio = (user.bio || "").replace(/\.+$/, "");
  const fullBio = [
    cleanBio ? `${cleanBio}.` : "",
    recentRepo ? `Working on ${recentRepo.name} right now.` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const bioLines = wrapText(fullBio, 62, 2);
  const metaParts = [
    user.location || null,
    `${user.followers.totalCount} followers`,
    `${user.repositories.totalCount} repositories`,
    `★ ${totalStars} stars`,
  ].filter(Boolean);

  const avatarEl = avatarUri
    ? `<defs><clipPath id="av-metro"><circle cx="782" cy="123" r="62"/></clipPath></defs>` +
      `<image href="${avatarUri}" x="720" y="61" width="124" height="124" preserveAspectRatio="xMidYMid slice" clip-path="url(#av-metro)"/>` +
      `<circle cx="782" cy="123" r="64" fill="none" stroke="${accent}" stroke-width="4"/>`
    : `<circle cx="782" cy="123" r="64" fill="${t.track}" stroke="${accent}" stroke-width="4"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="880" height="230" viewBox="0 0 880 230" role="img" aria-label="About ${esc(user.name || user.login)}: ${esc(fullBio)}">
<style>@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>
<rect x=".5" y=".5" width="879" height="229" rx="16" fill="${t.bg}" stroke="${t.border}"/>
<rect x="0" y="0" width="880" height="10" rx="5" fill="${accent}"/>
<circle cx="47" cy="47" r="11" fill="${accent}"/>
<text x="47" y="51" text-anchor="middle" font-family="${FONT_SANS}" font-size="12" font-weight="800" fill="#ffffff">M</text>
<text x="66" y="52" font-family="${FONT_SANS}" font-size="13" font-weight="800" letter-spacing=".04em" fill="${t.text}">Interchange</text>
<text x="36" y="104" font-family="${FONT_SANS}" font-size="30" font-weight="800" letter-spacing="-.02em" fill="${t.text}">${esc(user.name || user.login)}</text>
${avatarEl}
${bioLines
  .map(
    (line, i) =>
      `<text x="36" y="${140 + i * 24}" font-family="${FONT_SANS}" font-size="17" fill="${t.text}" fill-opacity=".86">${esc(line)}</text>`
  )
  .join("")}
<text x="36" y="190" font-family="${FONT_MONO}" font-size="13" fill="${t.muted}">${esc(metaParts.join("  ·  "))}</text>
</svg>`;
}

/* -------------------------------------------------------------------------- */
/* 3. METRO REPO CARD (430 x 204)                                             */
/* -------------------------------------------------------------------------- */
function renderMetroCard(repo, index, accent, mode) {
  const t = THEMES[mode];
  const langName = repo.primaryLanguage?.name || "Code";
  const langColor = getLangColor(langName, repo.primaryLanguage?.color, mode);
  const icon = getLangIcon(langName);
  const iconFill = isLightColor(langColor) ? "#1f2328" : "#ffffff";
  const defs = buildSymbolDefs([langName]);

  const desc = repo.description?.trim() || "A project in progress.";
  const descLines = wrapText(desc, 44, 2);
  const stationLabel = `Station ${String(index + 1).padStart(2, "0")}`;
  const statsText = `★ ${repo.stargazerCount}   ⑂ ${repo.forkCount}`;
  const badgeX = 30 + Math.max(76, Math.round(statsText.length * 8.2 + 12));

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="430" height="204" viewBox="0 0 430 204" role="img" aria-label="${esc(repo.name)}: ${esc(desc)}">
<style>@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>
${defs}
<rect x=".5" y=".5" width="429" height="203" rx="16" fill="${t.bg}" stroke="${t.border}"/>
<rect x="0" y="0" width="430" height="10" rx="5" fill="${accent}"/>
<circle cx="41" cy="43" r="11" fill="${accent}"/>
<text x="41" y="47" text-anchor="middle" font-family="${FONT_SANS}" font-size="12" font-weight="800" fill="#ffffff">M</text>
<text x="60" y="48" font-family="${FONT_SANS}" font-size="13" font-weight="800" letter-spacing=".04em" fill="${t.text}">${stationLabel}</text>
<circle cx="378" cy="46" r="20" fill="${langColor}"/>
<use href="#${icon.id}" x="366.8" y="34.8" width="22.4" height="22.4" fill="${iconFill}"/>
<text x="30" y="88" font-family="${FONT_MONO}" font-size="17" font-weight="800" fill="${t.text}">${esc(truncate(repo.name, 30))}</text>
${descLines
  .map(
    (line, i) =>
      `<text x="30" y="${114 + i * 20}" font-family="${FONT_SANS}" font-size="13.5" fill="${t.text}" fill-opacity=".8">${esc(line)}</text>`
  )
  .join("")}
<text x="30" y="172" font-family="${FONT_MONO}" font-size="12.5" font-weight="700" fill="${t.muted}" xml:space="preserve">${esc(statsText)}</text>
<rect x="${badgeX}" y="159" width="17" height="17" rx="3.7" fill="${langColor}"/>
<use href="#${icon.id}" x="${badgeX + 2.9}" y="161.9" width="11.2" height="11.2" fill="${iconFill}"/>
<text x="${badgeX + 23.5}" y="172" font-family="${FONT_MONO}" font-size="12.5" font-weight="700" fill="${t.muted}">${esc(langName)}</text>
</svg>`;
}

/* -------------------------------------------------------------------------- */
/* 4. METRO STACK / LANGUAGES (880 x 288)                                     */
/* -------------------------------------------------------------------------- */
function renderMetroStack(langs, accent, mode) {
  const t = THEMES[mode];
  const defs = buildSymbolDefs(langs.map((l) => l.name));
  const maxPct = langs[0]?.pct || 100;
  const height = 108 + langs.length * 36;

  const rows = langs
    .map((lang, i) => {
      const y = 93 + i * 36;
      const color = getLangColor(lang.name, lang.color, mode);
      const icon = getLangIcon(lang.name);
      const iconFill = isLightColor(color) ? "#1f2328" : "#ffffff";
      const barW = Math.max(10, Math.round((lang.pct / maxPct) * 540));
      return (
        `<g class="rv" style="animation-delay:${(0.1 + i * 0.08).toFixed(2)}s">` +
        `<rect x="36" y="${y}" width="22" height="22" rx="4.8" fill="${color}"/>` +
        `<use href="#${icon.id}" x="39.7" y="${(y + 3.7).toFixed(1)}" width="14.5" height="14.5" fill="${iconFill}"/>` +
        `<text x="68" y="${y + 17}" font-family="${FONT_SANS}" font-size="15" font-weight="700" fill="${t.text}">${esc(lang.name)}</text>` +
        `</g>` +
        `<rect x="230" y="${y + 3}" width="540" height="16" rx="8" fill="${t.track}"/>` +
        `<rect x="230" y="${y + 3}" width="${barW}" height="16" rx="8" fill="${color}" class="grow" style="animation-delay:${(i * 0.1).toFixed(1)}s"/>` +
        `<text x="844" y="${y + 17}" text-anchor="end" font-family="${FONT_MONO}" font-size="14" font-weight="700" fill="${t.muted}">${lang.pct}%</text>`
      );
    })
    .join("");

  const aria = langs.map((l) => `${l.name} ${l.pct}%`).join(", ");

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="880" height="${height}" viewBox="0 0 880 ${height}" role="img" aria-label="Lines: ${esc(aria)}">
<style>.grow{transform-box:fill-box;transform-origin:left;animation:gr 1.2s cubic-bezier(.2,.7,.2,1) both}@keyframes gr{from{transform:scaleX(0)}}.rv{animation:rv .45s cubic-bezier(.2,.7,.2,1) both}@keyframes rv{from{opacity:0;transform:translateY(8px)}}@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>
${defs}
<rect x=".5" y=".5" width="879" height="${height - 1}" rx="16" fill="${t.bg}" stroke="${t.border}"/>
<rect x="0" y="0" width="880" height="10" rx="5" fill="${accent}"/>
<circle cx="47" cy="47" r="11" fill="${accent}"/>
<text x="47" y="51" text-anchor="middle" font-family="${FONT_SANS}" font-size="12" font-weight="800" fill="#ffffff">M</text>
<text x="66" y="52" font-family="${FONT_SANS}" font-size="13" font-weight="800" letter-spacing=".04em" fill="${t.text}">Lines</text>
${rows}
</svg>`;
}

/* -------------------------------------------------------------------------- */
/* 5. METRO LOG / TIMETABLE (880 x 264)                                       */
/* -------------------------------------------------------------------------- */
function renderMetroLog(calendar, accent, mode) {
  const t = THEMES[mode];
  const { current, longest } = computeStreaks(calendar.weeks);
  const total = calendar.totalContributions;
  const recentWeeks = calendar.weeks.slice(-26);

  // 5-level heatmap color ramp based on accent color
  const levelColors =
    mode === "dark"
      ? {
          NONE: t.emptyCell,
          FIRST_QUARTILE: mixHex("#000000", accent, 0.45),
          SECOND_QUARTILE: mixHex("#000000", accent, 0.7),
          THIRD_QUARTILE: accent,
          FOURTH_QUARTILE: mixHex(accent, "#ffffff", 0.35),
        }
      : {
          NONE: t.emptyCell,
          FIRST_QUARTILE: mixHex("#ffffff", accent, 0.25),
          SECOND_QUARTILE: mixHex("#ffffff", accent, 0.55),
          THIRD_QUARTILE: accent,
          FOURTH_QUARTILE: mixHex("#000000", accent, 0.7),
        };

  const cells = [];
  recentWeeks.forEach((week, col) => {
    week.contributionDays.forEach((day, row) => {
      const x = 36 + col * 16;
      const y = 86 + row * 16;
      const fill = levelColors[day.contributionLevel] || t.emptyCell;
      const delay = (0.15 + col * 0.035 + row * 0.01).toFixed(2);
      cells.push(
        `<rect x="${x}" y="${y}" width="13" height="13" rx="3" fill="${fill}" class="hw" style="animation-delay:${delay}s"/>`
      );
    });
  });

  // Animated count-up steps for total contributions
  const steps = 8;
  const counterEls = [];
  for (let i = 0; i < steps; i++) {
    const progress = 1 - Math.pow(1 - i / (steps - 1), 2.2);
    const val = Math.round(total * progress);
    const delay = (0.4 + i * 0.163).toFixed(2);
    counterEls.push(
      `<text x="520" y="230" font-family="${FONT_SANS}" font-size="22" font-weight="800" fill="${t.text}" class="yr" style="animation-delay:${delay}s">${val}</text>`
    );
  }
  counterEls.push(
    `<text x="520" y="230" font-family="${FONT_SANS}" font-size="22" font-weight="800" fill="${t.text}" class="yre">${total}</text>`
  );

  const fmtDays = (n) => `${n} ${n === 1 ? "day" : "days"}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="880" height="264" viewBox="0 0 880 264" role="img" aria-label="${current}-day streak, best ${longest} days, ${total} contributions this year">
<style>.yr{opacity:0;animation:yr 0.163s steps(1) 1}@keyframes yr{from,to{opacity:1}}.yre{animation:yre 1.70s steps(1) 1}@keyframes yre{from,to{opacity:0}}.hw{animation:hw .45s ease-out both}@keyframes hw{from{opacity:0}}@media (prefers-reduced-motion: reduce){*{animation:none!important}.yr{display:none}.yre{opacity:1}}</style>
<rect x=".5" y=".5" width="879" height="263" rx="16" fill="${t.bg}" stroke="${t.border}"/>
<rect x="0" y="0" width="880" height="10" rx="5" fill="${accent}"/>
<circle cx="47" cy="47" r="11" fill="${accent}"/>
<text x="47" y="51" text-anchor="middle" font-family="${FONT_SANS}" font-size="12" font-weight="800" fill="#ffffff">M</text>
<text x="66" y="52" font-family="${FONT_SANS}" font-size="13" font-weight="800" letter-spacing=".04em" fill="${t.text}">Timetable · 26 weeks</text>
${cells.join("")}
<text x="520" y="92" font-family="${FONT_MONO}" font-size="11.5" letter-spacing=".1em" fill="${t.muted}">RUNNING FOR</text>
<text x="520" y="118" font-family="${FONT_SANS}" font-size="22" font-weight="800" fill="${t.text}">${fmtDays(current)}</text>
<text x="520" y="148" font-family="${FONT_MONO}" font-size="11.5" letter-spacing=".1em" fill="${t.muted}">LONGEST SERVICE</text>
<text x="520" y="174" font-family="${FONT_SANS}" font-size="22" font-weight="800" fill="${t.text}">${fmtDays(longest)}</text>
<text x="520" y="204" font-family="${FONT_MONO}" font-size="11.5" letter-spacing=".1em" fill="${t.muted}">TRIPS THIS YEAR</text>
${counterEls.join("")}
</svg>`;
}

/* -------------------------------------------------------------------------- */
/* MAIN                                                                       */
/* -------------------------------------------------------------------------- */
async function main() {
  console.log(`Fetching GitHub profile data for @${USERNAME}...`);
  const user = await fetchGitHubData(USERNAME);
  const avatarUri = await fetchAvatarDataUri(user.avatarUrl);
  const langs = computeLanguageStats(user.repositories.nodes);
  const accent = langs[0]?.color || "#DA5B0B";

  // Pick 2 featured repos (pinned first, fallback to recent non-profile repos)
  const featured = [...(user.pinnedItems?.nodes || [])];
  for (const r of user.repositories.nodes) {
    if (featured.length >= 2) break;
    if (
      r.name.toLowerCase() !== user.login.toLowerCase() &&
      !featured.some((f) => f.name === r.name)
    ) {
      featured.push(r);
    }
  }

  mkdirSync(ASSETS_DIR, { recursive: true });

  for (const mode of ["dark", "light"]) {
    writeFileSync(
      join(ASSETS_DIR, `metro-map-${mode}.svg`),
      renderMetroMap(user, avatarUri, accent, mode)
    );
    writeFileSync(
      join(ASSETS_DIR, `metro-about-${mode}.svg`),
      renderMetroAbout(user, avatarUri, accent, mode)
    );
    featured.forEach((repo, i) => {
      writeFileSync(
        join(ASSETS_DIR, `metro-card-${i}-${mode}.svg`),
        renderMetroCard(repo, i, accent, mode)
      );
    });
    writeFileSync(
      join(ASSETS_DIR, `metro-stack-${mode}.svg`),
      renderMetroStack(langs, accent, mode)
    );
    writeFileSync(
      join(ASSETS_DIR, `metro-log-${mode}.svg`),
      renderMetroLog(
        user.contributionsCollection.contributionCalendar,
        accent,
        mode
      )
    );
  }

  console.log(`Generated 12 Metro SVGs in ${ASSETS_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
