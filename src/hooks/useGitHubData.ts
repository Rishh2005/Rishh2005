import { useEffect, useState } from 'react';
import { LEETCODE_SNAPSHOT } from '../data/profileData';

export interface GitHubUser {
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

export interface GitHubRepo {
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

export interface LeetCodeStats {
  total: number;
  easy: number;
  medium: number;
  hard: number;
  live: boolean;
}

export interface LanguageShare {
  language: string;
  count: number;
  percentage: number;
}

interface GitHubState {
  user: GitHubUser | null;
  repos: GitHubRepo[];
  leetcode: LeetCodeStats;
  languageShares: LanguageShare[];
  totalStars: number;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

const FALLBACK_LEETCODE: LeetCodeStats = {
  total: LEETCODE_SNAPSHOT.total,
  easy: LEETCODE_SNAPSHOT.easy,
  medium: LEETCODE_SNAPSHOT.medium,
  hard: LEETCODE_SNAPSHOT.hard,
  live: false,
};

export function useGitHubData(username: string): GitHubState {
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [leetcode, setLeetcode] = useState<LeetCodeStats>(FALLBACK_LEETCODE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProfile() {
      setLoading(true);
      setError(null);

      // 1. Prefer server-side cached live stats endpoint (includes live LeetCode GraphQL)
      try {
        const refreshParam = attempt > 0 ? '?refresh=1' : '';
        const liveRes = await fetch(`/api/stats/live${refreshParam}`, {
          signal: controller.signal,
        });
        if (liveRes.ok) {
          const liveData = (await liveRes.json()) as {
            user: GitHubUser | null;
            repos: GitHubRepo[];
            leetcode?: LeetCodeStats;
          };
          if (liveData.user || (Array.isArray(liveData.repos) && liveData.repos.length > 0)) {
            setUser(liveData.user);
            setRepos(Array.isArray(liveData.repos) ? liveData.repos : []);
            if (liveData.leetcode && liveData.leetcode.total > 0) {
              setLeetcode(liveData.leetcode);
            }
            setLoading(false);
            return;
          }
          if (liveData.leetcode && liveData.leetcode.total > 0) {
            setLeetcode(liveData.leetcode);
          }
        }
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        // Fall through to direct GitHub fetch for static deployments
      }

      // 2. Fallback direct fetch (GitHub public API)
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${username}`, {
            signal: controller.signal,
            headers: { Accept: 'application/vnd.github+json' },
          }),
          fetch(
            `https://api.github.com/users/${username}/repos?sort=updated&per_page=100`,
            {
              signal: controller.signal,
              headers: { Accept: 'application/vnd.github+json' },
            }
          ),
        ]);

        if (!userRes.ok || !reposRes.ok) {
          throw new Error(
            userRes.status === 403 || reposRes.status === 403
              ? 'GitHub public API rate limit reached. Open GitHub directly to browse live repositories.'
              : 'Live GitHub data is temporarily unavailable.'
          );
        }

        const userData: GitHubUser = await userRes.json();
        const reposData: GitHubRepo[] = await reposRes.json();

        setUser(userData);
        setRepos(Array.isArray(reposData) ? reposData : []);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load live GitHub profile data.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProfile();
    return () => controller.abort();
  }, [username, attempt]);

  const ownRepos = repos.filter((repo) => !repo.fork);
  const sourceForLangs = ownRepos.length > 0 ? ownRepos : repos;
  const counts = new Map<string, number>();

  for (const repo of sourceForLangs) {
    if (repo.language) {
      counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
    }
  }

  const totalTagged = Array.from(counts.values()).reduce(
    (sum, value) => sum + value,
    0
  );

  const languageShares: LanguageShare[] =
    totalTagged > 0
      ? Array.from(counts.entries())
          .map(([language, count]) => ({
            language,
            count,
            percentage: Math.round((count / totalTagged) * 100),
          }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 6)
      : [];

  const totalStars = repos.reduce(
    (sum, repo) => sum + (repo.stargazers_count || 0),
    0
  );

  return {
    user,
    repos,
    leetcode,
    languageShares,
    totalStars,
    loading,
    error,
    retry: () => setAttempt((prev) => prev + 1),
  };
}
