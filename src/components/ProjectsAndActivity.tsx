import { useMemo, useState } from 'react';
import { ArrowUpRight, BarChart3, RefreshCw, Search } from 'lucide-react';
import { PROFILE, README_STAT_CARDS, type StatCardAsset } from '../data/profileData';
import type { GitHubRepo, LanguageShare } from '../hooks/useGitHubData';
import { Reveal } from './Reveal';

interface ProjectsAndActivityProps {
  repos: GitHubRepo[];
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
        className="flex min-h-[180px] flex-col items-start justify-between rounded-xl border border-[#1E2E25] bg-[#0E1511] p-6 transition-colors hover:border-[#4E9A74]"
      >
        <div className="space-y-2">
          <BarChart3 className="h-5 w-5 text-[#8FC7A9]" aria-hidden="true" />
          <h4 className="font-display text-lg font-semibold text-[#E6EFEA]">
            {card.title}
          </h4>
          <p className="text-sm text-[#7A9183]">{card.subtitle}</p>
        </div>
        <span className="mt-6 inline-flex items-center gap-1 text-xs font-medium text-[#8FC7A9]">
          Open on GitHub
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
      className="spotlight-card group block overflow-hidden rounded-xl border border-[#1E2E25] bg-[#0E1511] p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#4E9A74]"
    >
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-[#E6EFEA]">{card.title}</h4>
          <p className="text-xs text-[#687D70] truncate">{card.subtitle}</p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs text-[#7A9183] group-hover:text-[#8FC7A9] whitespace-nowrap shrink-0">
          GitHub
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </span>
      </div>
      <div className="overflow-hidden rounded-lg bg-[#0B100D]">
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
  languageShares,
  loading,
  error,
  onRetry,
}: ProjectsAndActivityProps) {
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('updated');
  const [showForks, setShowForks] = useState(false);

  const filteredRepos = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return repos
      .filter((repo) => (showForks ? true : !repo.fork))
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
  }, [repos, query, sortBy, showForks]);

  return (
    <>
      <section
        id="activity"
        className="mx-auto max-w-6xl border-b border-[#1E2E25] px-6 py-16 lg:px-8 lg:py-24"
      >
        <Reveal>
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.1em] text-[#8FC7A9]">
              06. Live README Graphs
            </p>
            <h2 className="font-display text-[clamp(2rem,4.5vw,3.4rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[#E6EFEA]">
              Fixed stats &amp; activity graphs.
            </h2>
            <p className="text-sm leading-relaxed text-[#94A89C]">
              Powered by the working Cloudflare Worker mirror (replacing the paused
              Vercel activity graph) and matching dark-emerald stats cards.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <Reveal delayMs={40}>
            <ResilientStatImage card={README_STAT_CARDS[0]} />
          </Reveal>
          <Reveal delayMs={100}>
            <ResilientStatImage card={README_STAT_CARDS[1]} />
          </Reveal>
          <Reveal delayMs={140} className="md:col-span-2">
            <ResilientStatImage card={README_STAT_CARDS[2]} />
          </Reveal>
          <Reveal delayMs={180} className="md:col-span-2">
            <ResilientStatImage card={README_STAT_CARDS[3]} />
          </Reveal>
        </div>

        {languageShares.length > 0 && (
          <Reveal delayMs={120}>
            <div className="mt-8 rounded-xl border border-[#1E2E25] bg-[#0E1511] p-6 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-[#E6EFEA]">
                  Live Repository Language Breakdown
                </h3>
                <p className="text-xs text-[#7A9183]">
                  Computed directly from public non-fork repositories
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {languageShares.map((item) => (
                  <div key={item.language} className="space-y-2">
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-medium text-[#C9D5CE]">
                        {item.language}
                      </span>
                      <span className="font-mono text-xs text-[#7A9183] tabular-nums">
                        {item.percentage}% ({item.count})
                      </span>
                    </div>
                    <svg
                      viewBox="0 0 100 4"
                      preserveAspectRatio="none"
                      className="h-1.5 w-full overflow-hidden rounded-full bg-[#1E2E25]"
                      aria-hidden="true"
                    >
                      <rect
                        x="0"
                        y="0"
                        width={Math.max(4, item.percentage)}
                        height="4"
                        rx="2"
                        fill="#4E9A74"
                      />
                    </svg>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 lg:px-8 lg:py-24">
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.1em] text-[#8FC7A9]">
                07. Open Source Feed
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#E6EFEA] sm:text-4xl">
                Latest public repositories.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="relative flex min-w-[200px] items-center">
                <Search
                  className="pointer-events-none absolute left-3 h-4 w-4 text-[#5E7366]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Filter repositories..."
                  aria-label="Filter repositories"
                  className="min-h-[40px] w-full rounded-lg border border-[#1E2E25] bg-[#0E1511] py-2 pr-3 pl-9 text-sm text-[#E6EFEA] placeholder:text-[#5E7366] focus:border-[#4E9A74] focus:outline-none focus:ring-1 focus:ring-[#4E9A74]"
                />
              </label>

              <div className="flex items-center rounded-lg border border-[#1E2E25] bg-[#0E1511] p-1">
                <button
                  type="button"
                  onClick={() => setSortBy('updated')}
                  className={`min-h-[32px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    sortBy === 'updated'
                      ? 'bg-[#1E2E25] text-[#E6EFEA]'
                      : 'text-[#7A9183] hover:text-[#E6EFEA]'
                  }`}
                >
                  Recent
                </button>
                <button
                  type="button"
                  onClick={() => setSortBy('stars')}
                  className={`min-h-[32px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    sortBy === 'stars'
                      ? 'bg-[#1E2E25] text-[#E6EFEA]'
                      : 'text-[#7A9183] hover:text-[#E6EFEA]'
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
                    ? 'border-[#4E9A74] bg-[#4E9A74]/15 text-[#8FC7A9]'
                    : 'border-[#1E2E25] bg-[#0E1511] text-[#94A89C] hover:text-[#E6EFEA]'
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
                  className="h-40 rounded-xl border border-[#1E2E25] bg-[#0E1511]/60 p-6"
                >
                  <div className="h-4 w-2/3 rounded bg-[#1E2E25]" />
                  <div className="mt-4 h-3 w-full rounded bg-[#15201A]" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#1E2E25] bg-[#0E1511] p-6 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <p className="text-sm font-medium text-[#E6EFEA]">
                  Could not load live repositories
                </p>
                <p className="text-sm text-[#7A9183]">{error}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#355041] px-4 py-2 text-xs font-medium text-[#E6EFEA] whitespace-nowrap hover:bg-[#15201A]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry
                </button>
                <a
                  href={`${PROFILE.githubUrl}?tab=repositories`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-[#4E9A74] px-4 py-2 text-xs font-semibold text-[#060C08] whitespace-nowrap hover:bg-[#8FC7A9]"
                >
                  Open GitHub
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : filteredRepos.length === 0 ? (
            <div className="rounded-xl border border-[#1E2E25] bg-[#0E1511] p-8 text-center">
              <p className="text-sm text-[#94A89C]">
                No repositories match your current filter.
              </p>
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
                    className="spotlight-card group flex h-full flex-col justify-between rounded-xl border border-[#1E2E25] bg-[#0E1511] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#4E9A74]"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-lg font-bold leading-snug text-[#E6EFEA] group-hover:text-[#8FC7A9] truncate">
                          {repo.name}
                        </h3>
                        <ArrowUpRight
                          className="mt-1 h-4 w-4 shrink-0 text-[#5E7366] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#8FC7A9]"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="line-clamp-3 text-sm leading-relaxed text-[#7A9183]">
                        {repo.description || 'Repository hosted on GitHub under @Rishh2005.'}
                      </p>
                    </div>

                    <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-[#94A89C] tabular-nums">
                      {repo.language && <span>{repo.language}</span>}
                      {repo.language && (
                        <span className="text-[#3B5244]" aria-hidden="true">
                          ·
                        </span>
                      )}
                      <span>
                        {repo.stargazers_count}{' '}
                        {repo.stargazers_count === 1 ? 'star' : 'stars'}
                      </span>
                      <span className="text-[#3B5244]" aria-hidden="true">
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
