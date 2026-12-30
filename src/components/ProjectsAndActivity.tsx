import { useMemo, useState } from 'react';
import { ArrowUpRight, BarChart3, RefreshCw, Search } from 'lucide-react';
import {
  LEETCODE_SNAPSHOT,
  PROFILE,
  STAT_CARDS,
  type StatCardAsset,
} from '../data/profileData';
import type { GitHubRepo, LanguageShare, LeetCodeStats } from '../hooks/useGitHubData';
import { Reveal } from './Reveal';

interface ProjectsAndActivityProps {
  repos: GitHubRepo[];
  leetcode: LeetCodeStats;
  languageShares: LanguageShare[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

type SortOption = 'updated' | 'stars';

function formatDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Recent';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

function handleSpotlightMove(event: React.MouseEvent<HTMLAnchorElement>) {
  const node = event.currentTarget;
  const rect = node.getBoundingClientRect();
  node.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
  node.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`);
}

function ResilientStatImage({ card }: { card: StatCardAsset }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <a
        href={card.href}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="Open"
        className="flex min-h-[180px] flex-col items-start justify-between rounded-xl border border-[#21262D] bg-[#161B22] p-6 transition-colors hover:border-[#26A641]"
      >
        <div className="space-y-2">
          <BarChart3 className="h-5 w-5 text-[#39D353]" aria-hidden="true" />
          <h4 className="font-display text-lg font-semibold text-[#E6EDF3]">
            {card.title}
          </h4>
          <p className="text-sm text-[#8B949E]">{card.subtitle}</p>
        </div>
        <span className="mt-6 inline-flex items-center gap-1 text-xs font-medium text-[#39D353]">
          Open Profile
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </a>
    );
  }

  return (
    <a
      href={card.href}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor="Open"
      onMouseMove={handleSpotlightMove}
      className="spotlight-card card-sheen group block overflow-hidden rounded-xl border border-[#21262D] bg-[#161B22] p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#26A641] hover:shadow-[0_18px_42px_-24px_rgba(38,166,65,0.45)]"
    >
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-[#E6EDF3]">{card.title}</h4>
          <p className="text-xs text-[#8B949E] truncate">{card.subtitle}</p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs text-[#8B949E] group-hover:text-[#39D353] whitespace-nowrap shrink-0">
          Open
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </span>
      </div>
      <div className="overflow-hidden rounded-lg bg-[#0D1117]">
        <img
          src={card.imageUrl}
          alt={card.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-auto w-full object-contain"
        />
      </div>
    </a>
  );
}

export function ProjectsAndActivity({
  repos,
  leetcode,
  languageShares,
  loading,
  error,
  onRetry,
}: ProjectsAndActivityProps) {
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('updated');
  const [showForks, setShowForks] = useState(false);
  const [selectedLang, setSelectedLang] = useState<string | null>(null);

  const filteredRepos = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return repos
      .filter((repo) => (showForks ? true : !repo.fork))
      .filter((repo) =>
        selectedLang ? repo.language === selectedLang : true
      )
      .filter((repo) => {
        if (!trimmed) return true;
        return (
          repo.name.toLowerCase().includes(trimmed) ||
          (repo.description ?? '').toLowerCase().includes(trimmed) ||
          (repo.language ?? '').toLowerCase().includes(trimmed)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'stars') {
          return b.stargazers_count - a.stargazers_count;
        }
        return (
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        );
      })
      .slice(0, 6);
  }, [repos, query, sortBy, showForks, selectedLang]);

  function handleLanguageClick(language: string) {
    setSelectedLang((prev) => (prev === language ? null : language));
    const feedEl = document.getElementById('repo-feed');
    if (feedEl && selectedLang !== language) {
      feedEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function clearFilters() {
    setQuery('');
    setSelectedLang(null);
    setShowForks(false);
  }

  const leetCodeCard: StatCardAsset = {
    id: 'leetcode',
    title: `LeetCode — @${PROFILE.leetcodeUsername}`,
    subtitle: `${leetcode.total} solved (${leetcode.easy} Easy · ${leetcode.medium} Medium · ${leetcode.hard} Hard)`,
    imageUrl: LEETCODE_SNAPSHOT.cardUrl,
    href: PROFILE.leetcodeUrl,
  };

  return (
    <>
      <section
        id="activity"
        className="mx-auto max-w-6xl border-b border-[#21262D] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24"
      >
        <Reveal>
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs text-[#39D353]">
              06. GitHub &amp; LeetCode Activity
            </p>
            <h2 className="font-display text-[clamp(2rem,4.5vw,3.4rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[#E6EDF3]">
              Live stats, streaks &amp; problem solving.
            </h2>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <Reveal delayMs={40}>
            <ResilientStatImage card={STAT_CARDS[0]} />
          </Reveal>
          <Reveal delayMs={100}>
            <ResilientStatImage card={STAT_CARDS[1]} />
          </Reveal>
          <Reveal delayMs={140} className="md:col-span-2">
            <ResilientStatImage card={STAT_CARDS[2]} />
          </Reveal>
          <Reveal delayMs={180} className="md:col-span-2">
            <ResilientStatImage card={STAT_CARDS[3]} />
          </Reveal>
          <Reveal delayMs={220} className="md:col-span-2">
            <ResilientStatImage card={leetCodeCard} />
          </Reveal>
        </div>

        {languageShares.length > 0 && (
          <Reveal delayMs={120}>
            <div className="mt-8 rounded-xl border border-[#21262D] bg-[#161B22] p-5 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-[#E6EDF3]">
                  Repository Language Breakdown
                </h3>
                <p className="text-xs text-[#8B949E]">
                  Computed live from public non-fork repositories
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {languageShares.map((item) => {
                  const isActive = selectedLang === item.language;
                  return (
                    <button
                      key={item.language}
                      type="button"
                      onClick={() => handleLanguageClick(item.language)}
                      aria-pressed={isActive}
                      className={`group rounded-lg border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353] ${
                        isActive
                          ? 'border-[#39D353] bg-[#0E4429]/60'
                          : 'border-transparent hover:border-[#30363D] hover:bg-[#0D1117]/70'
                      }`}
                    >
                      <div className="flex items-baseline justify-between text-sm">
                        <span
                          className={`font-medium transition-colors ${
                            isActive
                              ? 'text-[#39D353]'
                              : 'text-[#C9D1D9] group-hover:text-[#E6EDF3]'
                          }`}
                        >
                          {item.language}
                        </span>
                        <span className="font-mono text-xs text-[#8B949E] tabular-nums">
                          {item.percentage}% ({item.count})
                        </span>
                      </div>
                      <svg
                        viewBox="0 0 100 4"
                        preserveAspectRatio="none"
                        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#21262D]"
                        aria-hidden="true"
                      >
                        <rect
                          x="0"
                          y="0"
                          width={Math.max(4, item.percentage)}
                          height="4"
                          rx="2"
                          fill={isActive ? '#39D353' : '#26A641'}
                        />
                      </svg>
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>
        )}
      </section>

      <section
        id="repo-feed"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24"
      >
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl space-y-3">
              <p className="font-mono text-xs text-[#39D353]">
                07. Open Source Feed
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#E6EDF3] sm:text-4xl">
                Latest public repositories.
              </h2>
              {selectedLang && (
                <p className="text-xs text-[#8B949E]">
                  Showing <span className="text-[#39D353] font-medium">{selectedLang}</span> repositories
                  <span className="mx-2 text-[#30363D]" aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setSelectedLang(null)}
                    className="underline decoration-[#30363D] underline-offset-4 transition-colors hover:text-[#E6EDF3] hover:decoration-[#39D353]"
                  >
                    Clear language
                  </button>
                </p>
              )}
            </div>

            <div className="flex w-full flex-wrap items-center gap-3 lg:w-auto">
              <label className="relative flex w-full items-center sm:w-auto sm:min-w-[220px]">
                <Search
                  className="pointer-events-none absolute left-3 h-4 w-4 text-[#6E7681]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Filter repositories..."
                  aria-label="Filter repositories"
                  className="min-h-[40px] w-full rounded-lg border border-[#21262D] bg-[#161B22] py-2 pr-3 pl-9 text-sm text-[#E6EDF3] placeholder:text-[#6E7681] focus:border-[#26A641] focus:outline-none focus:ring-1 focus:ring-[#26A641]"
                />
              </label>

              <div className="flex items-center rounded-lg border border-[#21262D] bg-[#161B22] p-1">
                <button
                  type="button"
                  onClick={() => setSortBy('updated')}
                  className={`min-h-[32px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    sortBy === 'updated'
                      ? 'bg-[#21262D] text-[#E6EDF3]'
                      : 'text-[#8B949E] hover:text-[#E6EDF3]'
                  }`}
                >
                  Recent
                </button>
                <button
                  type="button"
                  onClick={() => setSortBy('stars')}
                  className={`min-h-[32px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    sortBy === 'stars'
                      ? 'bg-[#21262D] text-[#E6EDF3]'
                      : 'text-[#8B949E] hover:text-[#E6EDF3]'
                  }`}
                >
                  Stars
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowForks((prev) => !prev)}
                aria-pressed={showForks}
                className={`min-h-[40px] rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  showForks
                    ? 'border-[#26A641] bg-[#0E4429] text-[#39D353]'
                    : 'border-[#21262D] bg-[#161B22] text-[#8B949E] hover:text-[#E6EDF3]'
                }`}
              >
                {showForks ? 'Showing Forks' : 'Include Forks'}
              </button>
            </div>
          </div>
        </Reveal>

        <div className="mt-10">
          {loading ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-32 rounded-xl border border-[#21262D] bg-[#161B22]/60 p-6"
                >
                  <div className="h-4 w-2/3 rounded bg-[#21262D]" />
                  <div className="mt-6 h-3 w-1/2 rounded bg-[#1C2128]" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#21262D] bg-[#161B22] p-6 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <p className="text-sm font-medium text-[#E6EDF3]">
                  Could not load live repositories
                </p>
                <p className="text-sm text-[#8B949E]">{error}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#30363D] px-4 py-2 text-xs font-medium text-[#E6EDF3] whitespace-nowrap hover:bg-[#1C2128]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry
                </button>
                <a
                  href={`${PROFILE.githubUrl}?tab=repositories`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-[#26A641] px-4 py-2 text-xs font-semibold text-[#0D1117] whitespace-nowrap hover:bg-[#39D353]"
                >
                  Open GitHub
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : filteredRepos.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-xl border border-[#21262D] bg-[#161B22] p-8 text-center">
              <p className="text-sm text-[#8B949E]">
                No repositories match your current filter.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="min-h-[38px] rounded-lg border border-[#30363D] bg-[#0D1117] px-4 py-1.5 text-xs font-medium text-[#E6EDF3] transition-colors hover:border-[#39D353]"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredRepos.map((repo, index) => (
                <Reveal key={repo.id} delayMs={index * 60}>
                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="Repo"
                    onMouseMove={handleSpotlightMove}
                    className="spotlight-card group flex h-full flex-col justify-between rounded-xl border border-[#21262D] bg-[#161B22] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#26A641]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-lg font-bold leading-snug text-[#E6EDF3] group-hover:text-[#39D353] truncate">
                        {repo.name}
                      </h3>
                      <ArrowUpRight
                        className="mt-1 h-4 w-4 shrink-0 text-[#6E7681] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#39D353]"
                        aria-hidden="true"
                      />
                    </div>

                    <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-[#8B949E] tabular-nums">
                      {repo.language && <span>{repo.language}</span>}
                      {repo.language && (
                        <span className="text-[#30363D]" aria-hidden="true">
                          ·
                        </span>
                      )}
                      <span>
                        {repo.stargazers_count}{' '}
                        {repo.stargazers_count === 1 ? 'star' : 'stars'}
                      </span>
                      <span className="text-[#30363D]" aria-hidden="true">
                        ·
                      </span>
                      <span>{formatDate(repo.updated_at)}</span>
                    </p>
                  </a>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
