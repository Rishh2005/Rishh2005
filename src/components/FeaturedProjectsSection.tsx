import { ArrowUpRight } from 'lucide-react';
import { FEATURED_PROJECTS } from '../data/profileData';
import type { GitHubRepo } from '../hooks/useGitHubData';
import { Reveal } from './Reveal';

interface FeaturedProjectsSectionProps {
  repos?: GitHubRepo[];
}

const CARD_MOTIFS = [
  // 01: Layered bars motif
  (
    <svg viewBox="0 0 120 72" className="h-11 w-20 opacity-60 transition-opacity duration-300 group-hover:opacity-90 sm:h-14 sm:w-24" aria-hidden="true">
      <rect x="0" y="48" width="24" height="24" rx="4" fill="#0E4429" />
      <rect x="32" y="28" width="24" height="44" rx="4" fill="#006D32" />
      <rect x="64" y="14" width="24" height="58" rx="4" fill="#26A641" />
      <rect x="96" y="0" width="24" height="72" rx="4" fill="#39D353" />
    </svg>
  ),
  // 02: Orbital rings motif
  (
    <svg viewBox="0 0 120 72" className="h-11 w-20 opacity-60 transition-opacity duration-300 group-hover:opacity-90 sm:h-14 sm:w-24" aria-hidden="true">
      <circle cx="84" cy="36" r="30" fill="none" stroke="#0E4429" strokeWidth="2" />
      <circle cx="84" cy="36" r="20" fill="none" stroke="#26A641" strokeWidth="2" />
      <circle cx="84" cy="36" r="8" fill="#39D353" />
      <circle cx="54" cy="36" r="4" fill="#006D32" />
    </svg>
  ),
  // 03: Connected nodes motif
  (
    <svg viewBox="0 0 120 72" className="h-11 w-20 opacity-60 transition-opacity duration-300 group-hover:opacity-90 sm:h-14 sm:w-24" aria-hidden="true">
      <path d="M18 54 L52 20 L84 42 L106 16" fill="none" stroke="#26A641" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="18" cy="54" r="5" fill="#006D32" />
      <circle cx="52" cy="20" r="6" fill="#39D353" />
      <circle cx="84" cy="42" r="5" fill="#26A641" />
      <circle cx="106" cy="16" r="4" fill="#39D353" />
    </svg>
  ),
  // 04: Geometric grid motif
  (
    <svg viewBox="0 0 120 72" className="h-11 w-20 opacity-60 transition-opacity duration-300 group-hover:opacity-90 sm:h-14 sm:w-24" aria-hidden="true">
      <rect x="40" y="6" width="18" height="18" rx="3" fill="#0E4429" />
      <rect x="64" y="6" width="18" height="18" rx="3" fill="#26A641" />
      <rect x="88" y="6" width="18" height="18" rx="3" fill="#39D353" />
      <rect x="40" y="30" width="18" height="18" rx="3" fill="#006D32" />
      <rect x="64" y="30" width="18" height="18" rx="3" fill="#39D353" />
      <rect x="88" y="30" width="18" height="18" rx="3" fill="#0E4429" />
      <rect x="64" y="54" width="18" height="14" rx="3" fill="#26A641" />
    </svg>
  ),
];

export function FeaturedProjectsSection({ repos = [] }: FeaturedProjectsSectionProps) {
  function handleSpotlightMove(event: React.MouseEvent<HTMLAnchorElement>) {
    const node = event.currentTarget;
    const rect = node.getBoundingClientRect();
    node.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
    node.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`);
  }

  function findMatchedRepo(url: string): GitHubRepo | undefined {
    const slug = url.split('/').pop()?.toLowerCase();
    if (!slug) return undefined;
    return repos.find((repo) => repo.name.toLowerCase() === slug);
  }

  return (
    <section
      id="projects"
      className="mx-auto max-w-6xl border-b border-[#21262D] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24"
    >
      <Reveal>
        <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
          <p className="font-mono text-xs text-[#39D353] lg:col-span-3">
            02. Selected Work
          </p>
          <div className="lg:col-span-9">
            <h2 className="font-display text-[clamp(2rem,4.5vw,3.6rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[#E6EDF3]">
              Built to ship.
            </h2>
          </div>
        </div>
      </Reveal>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 sm:gap-5 md:grid-cols-2">
        {FEATURED_PROJECTS.map((project, index) => {
          const matchedRepo = findMatchedRepo(project.url);
          return (
            <Reveal key={project.title} delayMs={index * 80}>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="Open"
                onMouseMove={handleSpotlightMove}
                className="spotlight-card card-sheen group flex min-h-[210px] flex-col justify-between rounded-2xl border border-[#21262D] bg-[#161B22] p-6 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#39D353] hover:bg-[#E6EDF3] hover:text-[#0D1117] hover:shadow-[0_20px_50px_-24px_rgba(57,211,83,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353] sm:min-h-[250px] sm:p-8"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="font-mono text-2xl font-medium tracking-tight text-[#39D353] tabular-nums transition-colors group-hover:text-[#006D32] sm:text-3xl">
                      {project.number}
                    </span>
                    {matchedRepo && (
                      <p className="font-mono text-xs text-[#6E7681] tabular-nums transition-colors group-hover:text-[#24292F]">
                        {matchedRepo.language ? `${matchedRepo.language} · ` : ''}
                        {matchedRepo.stargazers_count}{' '}
                        {matchedRepo.stargazers_count === 1 ? 'star' : 'stars'}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 transition-transform duration-300 group-hover:scale-105">
                    {CARD_MOTIFS[index % CARD_MOTIFS.length]}
                  </div>
                </div>

                <div className="mt-8 flex items-end justify-between gap-4 sm:mt-12">
                  <div className="space-y-1.5 min-w-0">
                    <p className="font-mono text-xs text-[#8B949E] transition-colors group-hover:text-[#006D32]">
                      {project.category}
                    </p>
                    <h3 className="font-display text-xl font-bold tracking-tight text-[#E6EDF3] transition-colors group-hover:text-[#0D1117] sm:text-3xl break-words">
                      {project.title}
                    </h3>
                    <p className="font-mono text-xs text-[#6E7681] transition-colors group-hover:text-[#24292F]">
                      {project.tags.join(' · ')}
                    </p>
                  </div>

                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#30363D] text-[#E6EDF3] transition-all duration-300 group-hover:border-[#0D1117] group-hover:bg-[#0D1117] group-hover:text-[#39D353]">
                    <ArrowUpRight
                      className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </a>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
