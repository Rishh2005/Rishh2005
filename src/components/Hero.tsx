import { useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, FileText, User } from 'lucide-react';
import readmeRaw from '../../README.md?raw';
import { AnimatedCounter } from './AnimatedCounter';
import { Magnetic } from './MagneticButton';
import { PROFILE, SOCIAL_LINKS } from '../data/profileData';
import type { GitHubUser } from '../hooks/useGitHubData';

interface HeroProps {
  user: GitHubUser | null;
  totalStars: number;
  loading: boolean;
  onOpenReadme: () => void;
}

export function Hero({ user, totalStars, loading, onOpenReadme }: HeroProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const portraitRef = useRef<HTMLDivElement>(null);

  async function handleCopyReadme() {
    try {
      await navigator.clipboard.writeText(readmeRaw);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onOpenReadme();
    }
  }

  function handlePortraitMove(event: React.MouseEvent<HTMLDivElement>) {
    const node = portraitRef.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = node.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    node.style.transform = `perspective(1000px) rotateY(${(px * 9).toFixed(2)}deg) rotateX(${(
      -py * 9
    ).toFixed(2)}deg) scale3d(1.015, 1.015, 1)`;
    node.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`);
    node.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`);
  }

  function handlePortraitLeave() {
    const node = portraitRef.current;
    if (!node) return;
    node.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg) scale3d(1, 1, 1)';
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
            <p className="hero-rise font-mono text-xs uppercase tracking-[0.1em] text-[#94A89C]">
              <span>{PROFILE.role}</span>
              <span className="mx-2 text-[#3B5244]" aria-hidden="true">
                ·
              </span>
              <span>{PROFILE.location}</span>
            </p>

            <h1 className="hero-rise hero-rise-delay-1 font-display text-[clamp(2.8rem,6.4vw,5.4rem)] font-extrabold leading-[0.98] tracking-[-0.055em] text-[#E6EFEA]">
              Building <span className="outline-word">intelligent</span> systems.
            </h1>

            <p className="hero-rise hero-rise-delay-2 max-w-[58ch] text-base leading-relaxed text-[#A7B9AE] sm:text-lg">
              {PROFILE.bio}
            </p>

            <div className="hero-rise hero-rise-delay-3 flex flex-wrap items-center gap-4 pt-2">
              <Magnetic strength={0.22}>
                <button
                  type="button"
                  onClick={handleCopyReadme}
                  data-cursor="Copy"
                  className="btn-offset inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#4E9A74] bg-[#4E9A74] px-5 py-2.5 text-sm font-semibold text-[#060C08] whitespace-nowrap shrink-0 hover:bg-[#8FC7A9] hover:border-[#8FC7A9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FC7A9]"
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
                  className="btn-offset inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#2B4034] bg-[#0E1511] px-5 py-2.5 text-sm font-medium text-[#E6EFEA] whitespace-nowrap shrink-0 hover:border-[#8FC7A9] hover:bg-[#142019] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FC7A9]"
                >
                  <FileText className="h-4 w-4 text-[#8FC7A9]" aria-hidden="true" />
                  Inspect Markdown
                </button>
              </Magnetic>
            </div>
          </div>

          <div className="hero-rise hero-rise-delay-3 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#1E2E25] pt-6 text-sm text-[#94A89C]">
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="Open"
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#8FC7A9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FC7A9] rounded"
              >
                <span>{link.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <div className="hero-rise hero-rise-delay-2 lg:col-span-5">
          <div
            ref={portraitRef}
            onMouseMove={handlePortraitMove}
            onMouseLeave={handlePortraitLeave}
            data-cursor="RJ."
            className="spotlight-card relative h-full min-h-[340px] rounded-2xl border border-[#1E2E25] bg-[#0E1511] transition-transform duration-300 ease-out will-change-transform"
          >
            {!imageFailed ? (
              <img
                src="/assets/aistudio/image_6262f914.png"
                alt="Rishabh Jain moody portrait silhouette against deep forest green curtains"
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover object-center lg:h-full"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0E1511] via-[#080B09] to-[#173022] p-8 text-center">
                <User className="h-8 w-8 text-[#8FC7A9]" aria-hidden="true" />
                <p className="font-display text-xl font-semibold text-[#E6EFEA]">
                  {PROFILE.name}
                </p>
                <p className="text-sm text-[#94A89C]">{PROFILE.location}</p>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#080B09]/92 via-[#080B09]/35 to-transparent p-5">
              <p className="font-mono text-xs text-[#C9D5CE]">
                <span className="text-[#8FC7A9]">@{PROFILE.username}</span>
                <span className="mx-2 text-[#526B5C]" aria-hidden="true">
                  /
                </span>
                <span>{PROFILE.location}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-14 grid grid-cols-2 gap-6 border-t border-b border-[#1E2E25] py-7 lg:grid-cols-4 lg:gap-8">
        <div className="space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#7A9183]">
            National Hackathons
          </p>
          <p className="font-display text-3xl font-bold tracking-tight text-[#E6EFEA]">
            <AnimatedCounter value={40} suffix="+" />
          </p>
          <p className="text-xs text-[#5E7366]">SIH, EY Techathon &amp; more</p>
        </div>

        <div className="space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#7A9183]">
            MVPs Shipped
          </p>
          <p className="font-display text-3xl font-bold tracking-tight text-[#E6EFEA]">
            <AnimatedCounter value={10} suffix="+" />
          </p>
          <p className="text-xs text-[#5E7366]">Lead at Code With Bugs</p>
        </div>

        <div className="space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#7A9183]">
            Public Repositories
          </p>
          <p className="font-display text-3xl font-bold tracking-tight text-[#E6EFEA]">
            {loading ? '—' : <AnimatedCounter value={repoCount} />}
          </p>
          <p className="text-xs text-[#5E7366]">
            {user ? `${totalStars} stars · ${user.followers} followers` : 'github.com/Rishh2005'}
          </p>
        </div>

        <div className="space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#7A9183]">
            B.Tech Graduation
          </p>
          <p className="font-display text-3xl font-bold tracking-tight text-[#E6EFEA] tabular-nums">
            <AnimatedCounter value={2027} durationMs={1100} />
          </p>
          <p className="text-xs text-[#5E7366]">CS · AI, ML &amp; Deep Learning</p>
        </div>
      </div>
    </section>
  );
}
