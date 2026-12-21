import { useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, FileText } from 'lucide-react';
import readmeRaw from '../../README.md?raw';
import { AnimatedCounter } from './AnimatedCounter';
import { Magnetic } from './MagneticButton';
import { GITHUB_GREENS, PROFILE, SOCIAL_LINKS } from '../data/profileData';
import type { GitHubUser } from '../hooks/useGitHubData';

interface HeroProps {
  user: GitHubUser | null;
  totalStars: number;
  loading: boolean;
  onOpenReadme: () => void;
}

const CONTRIBUTION_PATTERN = [
  0, 1, 2, 1, 3, 2, 0, 1, 4, 2,
  1, 2, 3, 4, 2, 1, 2, 3, 2, 1,
  0, 3, 4, 2, 1, 3, 4, 1, 2, 3,
  2, 1, 2, 3, 4, 2, 3, 4, 1, 0,
  1, 4, 2, 1, 3, 2, 1, 2, 4, 3,
];

export function Hero({ user, totalStars, loading, onOpenReadme }: HeroProps) {
  const [copied, setCopied] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  async function handleCopyReadme() {
    try {
      await navigator.clipboard.writeText(readmeRaw);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onOpenReadme();
    }
  }

  function handlePanelMove(event: React.MouseEvent<HTMLDivElement>) {
    const node = panelRef.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = node.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    node.style.transform = `perspective(1000px) rotateY(${(px * 6).toFixed(2)}deg) rotateX(${(
      -py * 6
    ).toFixed(2)}deg)`;
    node.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`);
    node.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`);
  }

  function handlePanelLeave() {
    const node = panelRef.current;
    if (!node) return;
    node.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg)';
  }

  const repoCount = user?.public_repos ?? 41;

  return (
    <section
      id="top"
      className="mx-auto max-w-6xl px-6 pt-12 pb-16 lg:px-8 lg:pt-20 lg:pb-24"
    >
      <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-between gap-8 lg:col-span-7">
          <div className="space-y-6">
            <p className="hero-rise font-mono text-xs uppercase tracking-[0.1em] text-[#8B949E]">
              <span>{PROFILE.role}</span>
              <span className="mx-2 text-[#30363D]" aria-hidden="true">
                ·
              </span>
              <span>{PROFILE.location}</span>
            </p>

            <h1 className="hero-rise hero-rise-delay-1 font-display text-[clamp(2.8rem,6.4vw,5.4rem)] font-extrabold leading-[0.98] tracking-[-0.055em] text-[#E6EDF3]">
              Building <span className="outline-word">intelligent</span> systems.
            </h1>

            <p className="hero-rise hero-rise-delay-2 max-w-[58ch] text-base leading-relaxed text-[#8B949E] sm:text-lg">
              {PROFILE.bio}
            </p>

            <div className="hero-rise hero-rise-delay-3 flex flex-wrap items-center gap-4 pt-2">
              <Magnetic strength={0.22}>
                <button
                  type="button"
                  onClick={handleCopyReadme}
                  data-cursor="Copy"
                  className="btn-offset inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#26A641] bg-[#26A641] px-5 py-2.5 text-sm font-semibold text-[#0D1117] whitespace-nowrap shrink-0 hover:bg-[#39D353] hover:border-[#39D353] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353]"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Copied README.md
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Copy README.md
                    </>
                  )}
                </button>
              </Magnetic>

              <Magnetic strength={0.18}>
                <button
                  type="button"
                  onClick={onOpenReadme}
                  data-cursor="Read"
                  className="btn-offset inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#30363D] bg-[#161B22] px-5 py-2.5 text-sm font-medium text-[#E6EDF3] whitespace-nowrap shrink-0 hover:border-[#39D353] hover:bg-[#1C2128] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353]"
                >
                  <FileText className="h-4 w-4 text-[#39D353]" aria-hidden="true" />
                  Inspect Markdown
                </button>
              </Magnetic>
            </div>
          </div>

          <div className="hero-rise hero-rise-delay-3 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#21262D] pt-6 text-sm text-[#8B949E]">
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="Open"
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#39D353] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353] rounded"
              >
                <span>{link.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <div className="hero-rise hero-rise-delay-2 lg:col-span-5">
          <div
            ref={panelRef}
            onMouseMove={handlePanelMove}
            onMouseLeave={handlePanelLeave}
            data-cursor="GH"
            className="spotlight-card flex h-full flex-col justify-between gap-8 rounded-2xl border border-[#21262D] bg-[#161B22] p-7 transition-transform duration-300 ease-out will-change-transform"
          >
            <div className="space-y-4">
              <div className="flex items-baseline justify-between gap-4 border-b border-[#21262D] pb-4">
                <div>
                  <p className="font-display text-xl font-bold text-[#E6EDF3]">
                    {PROFILE.name}
                  </p>
                  <p className="font-mono text-xs text-[#39D353]">
                    @{PROFILE.username}
                  </p>
                </div>
                <p className="font-mono text-xs text-[#8B949E]">
                  {PROFILE.location}
                </p>
              </div>

              <div className="grid grid-cols-10 gap-1.5 py-2" aria-hidden="true">
                {CONTRIBUTION_PATTERN.map((level, index) => (
                  <svg
                    key={index}
                    viewBox="0 0 16 16"
                    className="h-full w-full rounded-[3px] transition-transform duration-200 hover:scale-125"
                  >
                    <rect
                      width="16"
                      height="16"
                      rx="3"
                      fill={GITHUB_GREENS[level].hex}
                    />
                  </svg>
                ))}
              </div>
            </div>

            <div className="space-y-4 border-t border-[#21262D] pt-5">
              <div className="space-y-1 text-sm leading-relaxed text-[#C9D1D9]">
                <p>Technical Lead at Code With Bugs</p>
                <p className="text-[#8B949E]">
                  GenAI · Computer Vision · Full-Stack
                </p>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8B949E]">
                  GitHub green ramp
                </span>
                <div className="flex items-center gap-1.5">
                  {GITHUB_GREENS.map((shade) => (
                    <svg
                      key={shade.hex}
                      viewBox="0 0 16 16"
                      className="h-3.5 w-3.5 rounded-[3px] border border-[#30363D]"
                    >
                      <title>{shade.hex}</title>
                      <rect width="16" height="16" fill={shade.hex} />
                    </svg>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-14 grid grid-cols-2 gap-6 border-t border-b border-[#21262D] py-7 lg:grid-cols-4 lg:gap-8">
        <div className="space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8B949E]">
            National Hackathons
          </p>
          <p className="font-display text-3xl font-bold tracking-tight text-[#E6EDF3]">
            <AnimatedCounter value={40} suffix="+" />
          </p>
          <p className="text-xs text-[#6E7681]">SIH, EY Techathon &amp; more</p>
        </div>

        <div className="space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8B949E]">
            MVPs Shipped
          </p>
          <p className="font-display text-3xl font-bold tracking-tight text-[#E6EDF3]">
            <AnimatedCounter value={10} suffix="+" />
          </p>
          <p className="text-xs text-[#6E7681]">Lead at Code With Bugs</p>
        </div>

        <div className="space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8B949E]">
            Public Repositories
          </p>
          <p className="font-display text-3xl font-bold tracking-tight text-[#E6EDF3]">
            {loading ? '—' : <AnimatedCounter value={repoCount} />}
          </p>
          <p className="text-xs text-[#6E7681]">
            {user ? `${totalStars} stars · ${user.followers} followers` : 'github.com/Rishh2005'}
          </p>
        </div>

        <div className="space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#8B949E]">
            B.Tech Graduation
          </p>
          <p className="font-display text-3xl font-bold tracking-tight text-[#E6EDF3] tabular-nums">
            <AnimatedCounter value={2027} durationMs={1100} />
          </p>
          <p className="text-xs text-[#6E7681]">CS · AI, ML &amp; Deep Learning</p>
        </div>
      </div>
    </section>
  );
}
