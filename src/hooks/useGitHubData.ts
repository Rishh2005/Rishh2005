import { useEffect, useState } from 'react';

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

export interface LanguageShare {
  language: string;
  count: number;
  percentage: number;
}

interface GitHubState {
  user: GitHubUser | null;
  repos: GitHubRepo[];
  languageShares: LanguageShare[];
  totalStars: number;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

export function useGitHubData(username: string): GitHubState {
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProfile() {
      setLoading(true);
      setError(null);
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
    languageShares,
    totalStars,
    loading,
    error,
    retry: () => setAttempt((prev) => prev + 1),
  };
}
