// Fetches live GitHub profile data across ALL owned repos via GraphQL (with GITHUB_TOKEN)
// or public REST API (including per-repo language bytes), with pinnedProjects support.

function selectProjects(allRepos, pinnedNames = [], fallbackProjects = []) {
  const byLower = new Map(allRepos.map((r) => [String(r.name || '').toLowerCase(), r]));
  const selected = [];

  if (Array.isArray(pinnedNames) && pinnedNames.length > 0) {
    for (const pin of pinnedNames) {
      const match = byLower.get(String(pin).toLowerCase());
      if (match) {
        selected.push(match);
      } else {
        const fb = fallbackProjects.find(
          (p) => String(p.name || '').toLowerCase() === String(pin).toLowerCase()
        );
        if (fb) selected.push(fb);
      }
    }
  }

  for (const r of allRepos) {
    if (selected.length >= 4) break;
    if (!selected.some((s) => s.name.toLowerCase() === r.name.toLowerCase())) {
      selected.push(r);
    }
  }

  return selected.slice(0, 4);
}

async function fetchGraphQL(username, token) {
  const query = `
    query($login: String!) {
      user(login: $login) {
        name
        bio
        location
        contributionsCollection {
          totalCommitContributions
          restrictedContributionsCount
          totalPullRequestContributions
          totalIssueContributions
        }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: {field: STARGAZERS, direction: DESC}) {
          totalCount
          nodes {
            name
            description
            url
            stargazerCount
            primaryLanguage { name }
            languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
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
  const rawRepos = reposRes.ok ? await reposRes.json() : [];
  const repos = Array.isArray(rawRepos) ? rawRepos.filter((r) => !r.fork) : [];

  // Fetch per-repo byte-level language breakdown across all non-fork repos
  const langTotals = new Map();
  await Promise.all(
    repos.map(async (r) => {
      try {
        if (!r.languages_url) return;
        const lRes = await fetch(r.languages_url, { headers });
        if (!lRes.ok) return;
        const lJson = await lRes.json();
        for (const [lang, bytes] of Object.entries(lJson || {})) {
          langTotals.set(lang, (langTotals.get(lang) || 0) + (Number(bytes) || 0));
        }
      } catch {
        if (r.language) langTotals.set(r.language, (langTotals.get(r.language) || 0) + 1);
      }
    })
  );

  return { user, repos, langTotals };
}

function buildLanguagePercentages(langTotals, fallbackLanguages) {
  const totalBytes = [...langTotals.values()].reduce((a, b) => a + b, 0);
  if (totalBytes <= 0) return fallbackLanguages;

  const top = [...langTotals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const topSum = top.reduce((s, [, v]) => s + v, 0) || 1;

  return top.map(([name, size]) => ({
    name,
    percent: Math.max(1, Math.round((size / topSum) * 100)),
  }));
}

export async function loadProfileData(config) {
  const username = (process.env.GITHUB_USERNAME || config.username || '').trim();
  const token = (process.env.GITHUB_TOKEN || '').trim();
  const useDemo = process.env.USE_DEMO_DATA === '1' || !username;

  if (useDemo) {
    return {
      hero: config.hero,
      stack: config.stack,
      links: config.links,
      stats: config.fallbackStats,
      projects: config.fallbackProjects,
      source: 'config-demo',
    };
  }

  try {
    if (token) {
      const u = await fetchGraphQL(username, token);
      if (!u) throw new Error(`User ${username} not found`);

      const nodes = u.repositories?.nodes || [];
      const stars = nodes.reduce((s, r) => s + (r.stargazerCount || 0), 0);

      const langTotals = new Map();
      for (const r of nodes) {
        for (const edge of r.languages?.edges || []) {
          const name = edge.node?.name;
          if (!name) continue;
          langTotals.set(name, (langTotals.get(name) || 0) + (edge.size || 0));
        }
      }

      const mappedRepos = nodes.map((r) => ({
        name: r.name,
        description: r.description || 'No description yet.',
        language: r.primaryLanguage?.name || '',
        stars: r.stargazerCount || 0,
        url: r.url,
      }));

      const projects = selectProjects(mappedRepos, config.pinnedProjects, config.fallbackProjects);

      return {
        hero: {
          flipWords: config.hero?.flipWords?.length
            ? config.hero.flipWords
            : (u.name || username).toUpperCase().split(/\s+/).slice(0, 2),
          role: config.hero?.role || u.bio || 'Software Developer',
          location: config.hero?.location || u.location || 'Hanoi City',
        },
        stack: config.stack,
        links: config.links,
        stats: {
          commits:
            (u.contributionsCollection?.totalCommitContributions || 0) +
            (u.contributionsCollection?.restrictedContributionsCount || 0),
          prs: u.contributionsCollection?.totalPullRequestContributions || 0,
          issues: u.contributionsCollection?.totalIssueContributions || 0,
          stars,
          repos: u.repositories?.totalCount || nodes.length,
          languages: buildLanguagePercentages(langTotals, config.fallbackStats.languages),
        },
        projects,
        source: 'github-graphql',
      };
    }

    const { user, repos, langTotals } = await fetchREST(username);
    const stars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);

    const mappedRepos = repos.map((r) => ({
      name: r.name,
      description: r.description || 'No description yet.',
      language: r.language || '',
      stars: r.stargazers_count || 0,
      url: r.html_url,
    }));

    const projects = selectProjects(mappedRepos, config.pinnedProjects, config.fallbackProjects);

    return {
      hero: {
        flipWords: config.hero?.flipWords,
        role: config.hero?.role || user.bio || 'Software Developer',
        location: config.hero?.location || user.location || 'Hanoi City',
      },
      stack: config.stack,
      links: config.links,
      stats: {
        ...config.fallbackStats,
        stars,
        repos: user.public_repos ?? repos.length,
        languages: buildLanguagePercentages(langTotals, config.fallbackStats.languages),
      },
      projects,
      source: 'github-rest',
    };
  } catch (err) {
    console.warn(`[warn] GitHub fetch failed (${err.message}), using fallback data from config.json.`);
    return {
      hero: config.hero,
      stack: config.stack,
      links: config.links,
      stats: config.fallbackStats,
      projects: config.fallbackProjects,
      source: 'fallback',
    };
  }
}
