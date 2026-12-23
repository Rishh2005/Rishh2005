import { useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Check, Copy, Download } from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';
import { Magnetic } from './MagneticButton';
import {
  GITHUB_GREENS,
  LEETCODE_SNAPSHOT,
  PROFILE,
  SOCIAL_LINKS,
} from '../data/profileData';
import type { GitHubUser } from '../hooks/useGitHubData';

interface HeroProps {
  user: GitHubUser | null;
  totalStars: number;
  loading: boolean;
}

const GRID_COLS = 10;
const CONTRIBUTION_PATTERN = [
  0, 1, 2, 1, 3, 2, 0, 1, 4, 2,
  1, 2, 3, 4, 2, 1, 2, 3, 2, 1,
  0, 3, 4, 2, 1, 3, 4, 1, 2, 3,
  2, 1, 2, 3, 4, 2, 3, 4, 1, 0,
  1, 4, 2, 1, 3, 2, 1, 2, 4, 3,
];

function getCellLevel(baseLevel: number, index: number, hoveredIndex: number | null): number {
  if (hoveredIndex === null) return baseLevel;
  const r1 = Math.floor(index / GRID_COLS);
  const c1 = index % GRID_COLS;
  const r2 = Math.floor(hoveredIndex / GRID_COLS);
  const c2 = hoveredIndex % GRID_COLS;
  const distance = Math.max(Math.abs(r1 - r2), Math.abs(c1 - c2));
  if (distance === 0) return 4;
  if (distance === 1) return Math.min(4, Math.max(baseLevel + 1, 2));
  return baseLevel;
}

export function Hero({ user, totalStars, loading }: HeroProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [hoveredCell, setHoveredCell] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  function handlePanelMove(event: React.MouseEvent<HTMLDivElement>) {
    const node = panelRef.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = node.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    node.style.transform = `perspective(1000px) rotateY(${(px * 5.5).toFixed(2)}deg) rotateX(${(
      -py * 5.5
    ).toFixed(2)}deg)`;
    node.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`);
    node.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`);
  }

  function handlePanelLeave() {
    const node = panelRef.current;
    setHoveredCell(null);
    if (!node) return;
    node.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg)';
  }

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const repoCount = user?.public_repos ?? 41;
  const activeHex =
    hoveredCell !== null
      ? GITHUB_GREENS[CONTRIBUTION_PATTERN[hoveredCell]].hex
      : null;

  return (
    <section
      id="top"
      className="mx-auto max-w-6xl px-6 pt-12 pb-16 lg:px-8 lg:pt-20 lg:pb-24"
    >
      <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-between gap-8 lg:col-span-7">
          <div className="space-y-6">
            <p className="hero-rise font-mono text-xs tracking-[0.04em] text-[#8B949E]">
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

            <div className="hero-rise hero-rise-delay-3 flex flex-wrap items-center gap-3 pt-2">
              <Magnetic strength={0.22}>
                <a
                  href="#projects"
                  data-cursor="Work"
                  className="btn-offset inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#26A641] bg-[#26A641] px-5 py-2.5 text-sm font-semibold text-[#0D1117] whitespace-nowrap shrink-0 hover:bg-[#39D353] hover:border-[#39D353] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353]"
                >
                  Explore Work
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </Magnetic>

              <Magnetic strength={0.18}>
                <a
                  href={PROFILE.resumePdfUrl}
                  download="Rishabh-Jain-Resume.pdf"
                  data-cursor="PDF"
                  className="btn-offset inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#30363D] bg-[#161B22] px-5 py-2.5 text-sm font-medium text-[#E6EDF3] whitespace-nowrap shrink-0 hover:border-[#39D353] hover:bg-[#1C2128] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353]"
                >
                  <Download className="h-4 w-4 text-[#39D353]" aria-hidden="true" />
                  Resume PDF
                </a>
              </Magnetic>

              <button
                type="button"
                onClick={handleCopyEmail}
                data-cursor="Copy"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-transparent px-3.5 py-2.5 text-sm font-medium text-[#8B949E] whitespace-nowrap shrink-0 transition-colors hover:border-[#21262D] hover:bg-[#161B22] hover:text-[#E6EDF3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#39D353]" aria-hidden="true" />
                    <span className="text-[#39D353]">Copied email</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy email</span>
                  </>
                )}
              </button>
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
                <p className="font-mono text-xs text-[#8B949E] tabular-nums">
                  GSSoC ’26 · #2
                </p>
              </div>

              <div
                className="grid grid-cols-10 gap-1.5 py-2"
                onMouseLeave={() => setHoveredCell(null)}
                aria-hidden="true"
              >
                {CONTRIBUTION_PATTERN.map((level, index) => {
                  const displayLevel = getCellLevel(level, index, hoveredCell);
                  const isFocused = hoveredCell === index;
                  return (
                    <svg
                      key={index}
                      viewBox="0 0 16 16"
                      onMouseEnter={() => setHoveredCell(index)}
                      className={`h-full w-full rounded-[3px] transition-transform duration-150 ${
                        isFocused ? 'scale-125' : 'scale-100'
                      }`}
                    >
                      <rect
                        width="16"
                        height="16"
                        rx="3"
                        fill={GITHUB_GREENS[displayLevel].hex}
                        className="transition-[fill] duration-150"
                      />
                    </svg>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4 border-t border-[#21262D] pt-5">
              <div className="space-y-1 text-sm leading-relaxed text-[#C9D1D9]">
                <p>Top 2 National · AI Agent Track (5,000+ peers)</p>
                <p className="text-[#8B949E]">
                  LeetCode @{PROFILE.leetcodeUsername} · {LEETCODE_SNAPSHOT.total} solved
                </p>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-xs text-[#8B949E] tabular-nums">
                  {activeHex ? `Shade ${activeHex}` : '6 Roles · Remote'}
                </span>
                <div className="flex items-center gap-1.5">
                  {GITHUB_GREENS.map((shade) => (
                    <svg
                      key={shade.hex}
                      viewBox="0 0 16 16"
                      className={`h-3.5 w-3.5 rounded-[3px] border transition-transform duration-150 ${
                        activeHex === shade.hex
                          ? 'scale-125 border-[#E6EDF3]'
                          : 'border-[#30363D]'
                      }`}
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
          <p className="font-mono text-xs text-[#8B949E]">
            GSSoC 2026 Rank
          </p>
          <p className="font-display text-3xl font-bold tracking-tight text-[#39D353] tabular-nums">
            Top <AnimatedCounter value={2} durationMs={700} />
          </p>
          <p className="text-xs text-[#6E7681]">AI Agent Track · 5,000 participants</p>
        </div>

        <div className="space-y-1">
          <p className="font-mono text-xs text-[#8B949E]">
            National Hackathons
          </p>
          <p className="font-display text-3xl font-bold tracking-tight text-[#E6EDF3] tabular-nums">
            <AnimatedCounter value={40} suffix="+" />
          </p>
          <p className="text-xs text-[#6E7681]">SIH, EY Techathon &amp; Algorand</p>
        </div>

        <div className="space-y-1">
          <p className="font-mono text-xs text-[#8B949E]">
            Public Repositories
          </p>
          <p className="font-display text-3xl font-bold tracking-tight text-[#E6EDF3] tabular-nums">
            {loading ? '—' : <AnimatedCounter value={repoCount} />}
          </p>
          <p className="text-xs text-[#6E7681]">
            {user ? `${totalStars} stars · ${user.followers} followers` : 'github.com/Rishh2005'}
          </p>
        </div>

        <div className="space-y-1">
          <p className="font-mono text-xs text-[#8B949E]">
            LeetCode Solved
          </p>
          <p className="font-display text-3xl font-bold tracking-tight text-[#E6EDF3] tabular-nums">
            <AnimatedCounter value={LEETCODE_SNAPSHOT.total} />
          </p>
          <p className="text-xs text-[#6E7681]">
            {LEETCODE_SNAPSHOT.easy}E · {LEETCODE_SNAPSHOT.medium}M · {LEETCODE_SNAPSHOT.hard}H
          </p>
        </div>
      </div>
    </section>
  );
}
