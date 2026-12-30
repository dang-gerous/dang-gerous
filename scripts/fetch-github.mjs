// Fetches live GitHub profile data via GraphQL (with GITHUB_TOKEN) or public REST API,
// with graceful fallback to config.json demo data.

function computeStreaks(days) {
  let longest = 0;
  let running = 0;
  for (const d of days) {
    if (d.contributionCount > 0) {
      running++;
      if (running > longest) longest = running;
    } else {
      running = 0;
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
  return { currentStreak: current, longestStreak: longest };
}

function levelFromCount(count) {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 10) return 3;
  return 4;
}

function formatMonthYear(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function shortHash(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(7, '0').slice(0, 7);
}

async function fetchGraphQL(username, token) {
  const query = `
    query($login: String!) {
      user(login: $login) {
        name
        bio
        location
        createdAt
        websiteUrl
        contributionsCollection {
          totalCommitContributions
          restrictedContributionsCount
          totalPullRequestContributions
          totalIssueContributions
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                date
              }
            }
          }
        }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: {field: STARGAZERS, direction: DESC}) {
          totalCount
          nodes {
            name
            description
            url
            stargazerCount
            pushedAt
            primaryLanguage { name }
            languages(first: 6, orderBy: {field: SIZE, direction: DESC}) {
              edges {
                size
                node { name }
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'readme-profile-cards',
    },
    body: JSON.stringify({ query, variables: { login: username } }),
  });

  if (!res.ok) throw new Error(`GraphQL HTTP ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error(json.errors[0]?.message || 'GraphQL error');
  return json.data?.user;
}

async function fetchREST(username) {
  const headers = { 'User-Agent': 'readme-profile-cards', Accept: 'application/vnd.github+json' };
  const [userRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
    fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated&type=owner`,
      { headers }
    ),
  ]);
  if (!userRes.ok) throw new Error(`REST user HTTP ${userRes.status}`);
  const user = await userRes.json();
  const repos = reposRes.ok ? await reposRes.json() : [];
  return { user, repos: Array.isArray(repos) ? repos.filter((r) => !r.fork) : [] };
}

export async function loadProfileData(config) {
  const username = (process.env.GITHUB_USERNAME || config.username || '').trim();
  const token = (process.env.GITHUB_TOKEN || '').trim();
  const useDemo = process.env.USE_DEMO_DATA === '1' || !username;

  if (useDemo) {
    return {
      hero: config.hero,
      about: config.about,
      stack: config.stack,
      links: config.links,
      footer: config.footer,
      stats: config.fallbackStats,
      projects: config.fallbackProjects,
      source: 'config-demo',
    };
  }

  try {
    if (token) {
      const u = await fetchGraphQL(username, token);
      if (!u) throw new Error(`User ${username} not found`);

      const repos = u.repositories?.nodes || [];
      const stars = repos.reduce((s, r) => s + (r.stargazerCount || 0), 0);

      // Aggregate languages by byte size
      const langTotals = new Map();
      for (const r of repos) {
        for (const edge of r.languages?.edges || []) {
          const name = edge.node?.name;
          if (!name) continue;
          langTotals.set(name, (langTotals.get(name) || 0) + (edge.size || 0));
        }
      }
      const totalBytes = [...langTotals.values()].reduce((a, b) => a + b, 0) || 1;
      const languages = [...langTotals.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, size]) => ({
          name,
          percent: Math.max(1, Math.round((size / totalBytes) * 100)),
        }));

      const weeks = u.contributionsCollection?.contributionCalendar?.weeks || [];
      const flatDays = weeks.flatMap((w) => w.contributionDays || []);
      const { currentStreak, longestStreak } = computeStreaks(flatDays);
      const heatmap = weeks.map((w) =>
        (w.contributionDays || []).map((d) => levelFromCount(d.contributionCount))
      );

      const recentRepos = [...repos]
        .sort((a, b) => new Date(b.pushedAt || 0) - new Date(a.pushedAt || 0))
        .slice(0, 3);

      const autoCommits = recentRepos.map((r, idx) => ({
        hash: shortHash(`${r.name}-${r.pushedAt}`),
        branch: idx === 0 ? 'HEAD -> main' : undefined,
        message: `${idx === 0 ? 'working on' : 'worked on'} ${r.name}${r.description ? `: ${r.description}` : ''}`,
        date: formatMonthYear(r.pushedAt),
      }));

      const topProjects = repos.slice(0, 4).map((r) => ({
        name: r.name,
        description: r.description || 'No description yet.',
        language: r.primaryLanguage?.name || '',
        stars: r.stargazerCount || 0,
        url: r.url,
      }));

      const createdYear = u.createdAt ? new Date(u.createdAt).getFullYear() : 2021;

      return {
        hero: {
          flipWords: config.hero?.flipWords?.length
            ? config.hero.flipWords
            : (u.name || username).toUpperCase().split(/\s+/).slice(0, 2),
          role: config.hero?.role || u.bio || 'Software Developer',
          location: config.hero?.location || u.location || 'Earth',
        },
        about: {
          since: config.about?.since || `since ${createdYear}`,
          initMessage:
            config.about?.initMessage ||
            `init: ${config.hero?.role || u.bio || 'Developer'}, ${config.hero?.location || u.location || 'Earth'}`,
          commits: autoCommits.length ? autoCommits : config.about?.commits,
        },
        stack: config.stack,
        links: config.links,
        footer: config.footer,
        stats: {
          commits:
            (u.contributionsCollection?.totalCommitContributions || 0) +
            (u.contributionsCollection?.restrictedContributionsCount || 0),
          prs: u.contributionsCollection?.totalPullRequestContributions || 0,
          issues: u.contributionsCollection?.totalIssueContributions || 0,
          stars,
          repos: u.repositories?.totalCount || repos.length,
          languages: languages.length ? languages : config.fallbackStats.languages,
          currentStreak,
          longestStreak,
          totalContributions:
            u.contributionsCollection?.contributionCalendar?.totalContributions || 0,
          heatmap,
        },
        projects: topProjects.length ? topProjects : config.fallbackProjects,
        source: 'github-graphql',
      };
    }

    // Public REST fallback (no token required)
    const { user, repos } = await fetchREST(username);
    const stars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);

    const langCounts = new Map();
    for (const r of repos) {
      if (r.language) langCounts.set(r.language, (langCounts.get(r.language) || 0) + 1);
    }
    const langTotal = [...langCounts.values()].reduce((a, b) => a + b, 0) || 1;
    const languages = [...langCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({
        name,
        percent: Math.max(1, Math.round((count / langTotal) * 100)),
      }));

    const byStars = [...repos].sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0));
    const topProjects = byStars.slice(0, 4).map((r) => ({
      name: r.name,
      description: r.description || 'No description yet.',
      language: r.language || '',
      stars: r.stargazers_count || 0,
      url: r.html_url,
    }));

    const autoCommits = repos.slice(0, 3).map((r, idx) => ({
      hash: shortHash(`${r.name}-${r.pushed_at}`),
      branch: idx === 0 ? 'HEAD -> main' : undefined,
      message: `${idx === 0 ? 'working on' : 'worked on'} ${r.name}${r.description ? `: ${r.description}` : ''}`,
      date: formatMonthYear(r.pushed_at),
    }));

    return {
      hero: {
        flipWords: config.hero?.flipWords,
        role: config.hero?.role || user.bio || 'Software Developer',
        location: config.hero?.location || user.location || 'Earth',
      },
      about: {
        since:
          config.about?.since ||
          `since ${user.created_at ? new Date(user.created_at).getFullYear() : 2021}`,
        initMessage: config.about?.initMessage,
        commits: autoCommits.length ? autoCommits : config.about?.commits,
      },
      stack: config.stack,
      links: config.links,
      footer: config.footer,
      stats: {
        ...config.fallbackStats,
        stars,
        repos: user.public_repos ?? repos.length,
        languages: languages.length ? languages : config.fallbackStats.languages,
      },
      projects: topProjects.length ? topProjects : config.fallbackProjects,
      source: 'github-rest',
    };
  } catch (err) {
    console.warn(`[warn] GitHub fetch failed (${err.message}), using fallback data from config.json.`);
    return {
      hero: config.hero,
      about: config.about,
      stack: config.stack,
      links: config.links,
      footer: config.footer,
      stats: config.fallbackStats,
      projects: config.fallbackProjects,
      source: 'fallback',
    };
  }
}
