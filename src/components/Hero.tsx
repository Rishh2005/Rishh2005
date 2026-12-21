import { useState } from 'react';
import { ArrowUpRight, Check, Copy, FileText, User } from 'lucide-react';
import readmeRaw from '../../README.md?raw';
import { PROFILE, SOCIAL_LINKS, STACK_CATEGORIES } from '../data/profileData';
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

  const totalTechnologies = STACK_CATEGORIES.reduce(
    (sum, category) => sum + category.items.length,
    0
  );

  async function handleCopyReadme() {
    try {
      await navigator.clipboard.writeText(readmeRaw);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onOpenReadme();
    }
  }

  const metrics = [
    {
      label: 'Public Repositories',
      value: loading
        ? '—'
        : user
          ? user.public_repos.toLocaleString()
          : '41',
      detail: user ? 'Synced from @Rishh2005' : 'github.com/Rishh2005',
    },
    {
      label: 'GitHub Followers',
      value: loading
        ? '—'
        : user
          ? user.followers.toLocaleString()
          : '—',
      detail: user
        ? `${user.following.toLocaleString()} following`
        : 'Live count via GitHub',
    },
    {
      label: 'Repository Stars',
      value: loading ? '—' : user ? totalStars.toLocaleString() : '—',
      detail: 'Across public repos',
    },
    {
      label: 'Core Tools',
      value: String(totalTechnologies),
      detail: 'Across 6 domains',
    },
  ];

  return (
    <section
      id="top"
      className="mx-auto max-w-6xl px-6 pt-12 pb-16 lg:px-8 lg:pt-16 lg:pb-24"
    >
      <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-between gap-8 lg:col-span-7">
          <div className="space-y-6">
            <p className="text-sm font-medium text-[#94A89C]">
              <span>{PROFILE.role}</span>
              <span className="mx-2 text-[#3B5244]" aria-hidden="true">
                ·
              </span>
              <span>{PROFILE.location}</span>
            </p>

            <h1 className="font-display text-[clamp(2.4rem,4.7vw,3.9rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#E6EFEA]">
              Building ML models and web apps people actually use.
            </h1>

            <p className="max-w-[58ch] text-base leading-relaxed text-[#A7B9AE] sm:text-[17px]">
              {PROFILE.bio}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleCopyReadme}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#4E9A74] px-5 py-2.5 text-sm font-semibold text-[#060C08] whitespace-nowrap shrink-0 transition-colors hover:bg-[#8FC7A9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FC7A9] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B09]"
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

              <button
                type="button"
                onClick={onOpenReadme}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1E2E25] bg-[#0E1511] px-5 py-2.5 text-sm font-medium text-[#E6EFEA] whitespace-nowrap shrink-0 transition-colors hover:border-[#355041] hover:bg-[#142019] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FC7A9]"
              >
                <FileText className="h-4 w-4 text-[#8FC7A9]" aria-hidden="true" />
                Inspect Markdown
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#1E2E25] pt-6 text-sm text-[#94A89C]">
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#8FC7A9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FC7A9] rounded"
              >
                <span>{link.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-full min-h-[320px] overflow-hidden rounded-2xl border border-[#1E2E25] bg-[#0E1511]">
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
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#080B09]/90 via-[#080B09]/35 to-transparent p-5">
              <p className="text-xs text-[#C9D5CE]">
                <span className="font-mono text-[#8FC7A9]">@{PROFILE.username}</span>
                <span className="mx-2 text-[#526B5C]" aria-hidden="true">
                  /
                </span>
                <span>{PROFILE.location}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 grid grid-cols-2 gap-6 border-t border-b border-[#1E2E25] py-7 lg:grid-cols-4 lg:gap-8">
        {metrics.map((metric) => (
          <div key={metric.label} className="space-y-1">
            <p className="text-xs font-medium text-[#7A9183]">{metric.label}</p>
            <p className="font-mono text-2xl font-medium tracking-tight text-[#E6EFEA] tabular-nums sm:text-3xl">
              {metric.value}
            </p>
            <p className="text-xs text-[#5E7366]">{metric.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
