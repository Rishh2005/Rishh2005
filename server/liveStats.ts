const GITHUB_USERNAME = 'Rishh2005';
const LEETCODE_USERNAME = 'Rishabh1913';
const CACHE_TTL_MS = 1000 * 60 * 5; // 5 minutes

export interface LiveGitHubUser {
  login: string;
  name: string | null;
  bio: string | null;
  location: string | null;
  public_repos: number;
  followers: number;
  following: number;
  avatar_url: string;
  html_url: string;
  created_at: string;
}

export interface LiveGitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  fork: boolean;
  topics?: string[];
}

export interface LiveLeetCodeStats {
  total: number;
  easy: number;
  medium: number;
  hard: number;
  live: boolean;
}

export interface LiveStatsPayload {
  user: LiveGitHubUser | null;
  repos: LiveGitHubRepo[];
  leetcode: LiveLeetCodeStats;
  fetchedAt: string;
}

const DEFAULT_LEETCODE: LiveLeetCodeStats = {
  total: 86,
  easy: 54,
  medium: 22,
  hard: 10,
  live: false,
};

let cachedStats: { payload: LiveStatsPayload; expiresAt: number } | null = null;

function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'rishh2005-portfolio',
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchGitHubData(): Promise<{
  user: LiveGitHubUser | null;
  repos: LiveGitHubRepo[];
}> {
  const headers = githubHeaders();
  const userRes = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
    headers,
    signal: AbortSignal.timeout(8000),
  });
  if (!userRes.ok) {
    throw new Error(`GitHub user API returned ${userRes.status}`);
  }
  const user = (await userRes.json()) as LiveGitHubUser;

  const repos: LiveGitHubRepo[] = [];
  for (let page = 1; page <= 5; page++) {
    const repoRes = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100&page=${page}`,
      { headers, signal: AbortSignal.timeout(8000) }
    );
    if (!repoRes.ok) break;
    const batch = (await repoRes.json()) as LiveGitHubRepo[];
    if (!Array.isArray(batch) || batch.length === 0) break;
    repos.push(...batch);
    if (batch.length < 100) break;
  }

  return { user, repos };
}

async function fetchLeetCodeStats(): Promise<LiveLeetCodeStats> {
  const response = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'rishh2005-portfolio',
    },
    body: JSON.stringify({
      query: `query userProblemsSolved($username: String!) {
        matchedUser(username: $username) {
          submitStatsGlobal {
            acSubmissionNum { difficulty count }
          }
        }
      }`,
      variables: { username: LEETCODE_USERNAME },
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`LeetCode GraphQL returned ${response.status}`);
  }

  const json = (await response.json()) as {
    data?: {
      matchedUser?: {
        submitStatsGlobal?: {
          acSubmissionNum?: { difficulty: string; count: number }[];
        };
      };
    };
  };

  const rows = json?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error('LeetCode response missing stats');
  }

  const byDiff = new Map<string, number>();
  for (const row of rows) {
    byDiff.set(row.difficulty.toLowerCase(), Number(row.count) || 0);
  }

  return {
    total: byDiff.get('all') ?? 0,
    easy: byDiff.get('easy') ?? 0,
    medium: byDiff.get('medium') ?? 0,
    hard: byDiff.get('hard') ?? 0,
    live: true,
  };
}

export async function getLiveStats(forceRefresh = false): Promise<LiveStatsPayload> {
  const now = Date.now();
  if (!forceRefresh && cachedStats && now < cachedStats.expiresAt) {
    return cachedStats.payload;
  }

  const [ghResult, lcResult] = await Promise.allSettled([
    fetchGitHubData(),
    fetchLeetCodeStats(),
  ]);

  const user =
    ghResult.status === 'fulfilled'
      ? ghResult.value.user
      : (cachedStats?.payload.user ?? null);

  const repos =
    ghResult.status === 'fulfilled'
      ? ghResult.value.repos
      : (cachedStats?.payload.repos ?? []);

  const leetcode =
    lcResult.status === 'fulfilled'
      ? lcResult.value
      : (cachedStats?.payload.leetcode ?? DEFAULT_LEETCODE);

  const payload: LiveStatsPayload = {
    user,
    repos,
    leetcode,
    fetchedAt: new Date().toISOString(),
  };

  if (user || leetcode.live) {
    cachedStats = {
      payload,
      expiresAt: now + CACHE_TTL_MS,
    };
  }

  return payload;
}
