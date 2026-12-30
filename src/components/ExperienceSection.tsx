import { useEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import { EXPERIENCE_ITEMS, type ExperienceItem } from '../data/profileData';
import { Reveal } from './Reveal';

type RoleFilter = 'all' | 'ai' | 'other';

const FILTER_OPTIONS: { id: RoleFilter; label: string }[] = [
  { id: 'all', label: 'All roles' },
  { id: 'ai', label: 'AI & ML' },
  { id: 'other', label: 'Open source & web' },
];

function matchesFilter(item: ExperienceItem, filter: RoleFilter): boolean {
  if (filter === 'all') return true;
  const text = `${item.role} ${item.company} ${item.skills}`.toLowerCase();
  const isAiRole =
    text.includes('ai ') ||
    text.includes('machine learning') ||
    text.includes('artificial intelligence');
  return filter === 'ai' ? isAiRole : !isAiRole || item.company.includes('GirlScript') || item.company.includes('1M1B');
}

function CompanyLogo({ item }: { item: ExperienceItem }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#30363D] bg-[#161B22] font-display text-sm font-bold text-[#39D353]">
        {item.company
          .split(' ')
          .slice(0, 2)
          .map((part) => part[0])
          .join('')}
      </div>
    );
  }

  return (
    <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#30363D] bg-white p-1.5 transition-transform duration-300 group-hover:scale-105">
      <img
        src={item.logo}
        alt={`${item.company} logo`}
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </div>
  );
}

export function ExperienceSection() {
  const [filter, setFilter] = useState<RoleFilter>('all');
  const listRef = useRef<HTMLDivElement>(null);
  const didMountRef = useRef(false);

  const visibleItems = EXPERIENCE_ITEMS.filter((item) =>
    matchesFilter(item, filter)
  );

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    if (!listRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cards = listRef.current.querySelectorAll('.exp-row');
    if (cards.length === 0) return;
    const anim = animate(cards, {
      opacity: [0, 1],
      translateY: [14, 0],
      delay: stagger(55),
      duration: 420,
      ease: 'outExpo',
    });
    return () => {
      anim.revert();
    };
  }, [filter]);

  return (
    <section
      id="experience"
      className="mx-auto max-w-6xl border-b border-[#21262D] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24"
    >
      <Reveal>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <p className="font-mono text-xs text-[#39D353] lg:col-span-3">
            01. Experience
          </p>
          <div className="flex flex-col justify-between gap-6 lg:col-span-9 lg:flex-row lg:items-end">
            <div className="space-y-4">
              <h2 className="font-display text-[clamp(2rem,4.5vw,3.6rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[#E6EDF3]">
                Work that moves from idea to impact.
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-[#8B949E] sm:text-base">
                Six roles across AI content systems, healthcare ML pipelines,
                retrieval workflows, open-source multi-agent engineering, climate
                analytics, and client web delivery.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter experience roles"
              className="flex max-w-full flex-wrap items-center gap-1 self-start rounded-xl border border-[#21262D] bg-[#161B22] p-1 lg:self-end shrink-0"
            >
              {FILTER_OPTIONS.map((option) => {
                const isSelected = filter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setFilter(option.id)}
                    className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353] sm:min-h-[36px] ${
                      isSelected
                        ? 'bg-[#26A641] text-[#0D1117]'
                        : 'text-[#8B949E] hover:text-[#E6EDF3]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Reveal>

      <div
        ref={listRef}
        className="mt-10 divide-y divide-[#21262D] border-t border-b border-[#21262D] sm:mt-14"
      >
        {visibleItems.map((item, index) => (
          <Reveal key={`${item.company}-${item.date}`} delayMs={index * 55}>
            <article className="exp-row group relative grid grid-cols-1 gap-4 py-6 transition-all duration-300 hover:bg-[#161B22]/60 sm:-mx-4 sm:gap-5 sm:rounded-xl sm:px-4 sm:py-8 lg:grid-cols-12 lg:gap-8">
              <div className="relative flex items-start gap-4 lg:col-span-4">
                {index < visibleItems.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-14 -bottom-8 left-6 hidden w-px bg-[#21262D] transition-colors duration-300 group-hover:bg-[#26A641]/60 lg:block"
                  />
                )}
                <CompanyLogo item={item} />
                <div className="min-w-0 space-y-1">
                  <p className="font-mono text-xs text-[#39D353] tabular-nums">
                    {item.date}
                  </p>
                  <p className="text-xs text-[#8B949E]">
                    {item.type}
                    <span className="mx-1.5 text-[#30363D]" aria-hidden="true">
                      ·
                    </span>
                    {item.duration}
                  </p>
                  <p className="text-xs text-[#6E7681]">{item.location}</p>
                </div>
              </div>

              <div className="space-y-3 lg:col-span-8">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#E6EDF3] transition-colors group-hover:text-[#39D353] sm:text-2xl">
                    {item.role}
                  </h3>
                  <p className="mt-0.5 text-sm font-semibold text-[#26A641]">
                    {item.company}
                  </p>
                </div>

                <p className="max-w-2xl text-sm leading-relaxed text-[#8B949E]">
                  {item.summary}
                </p>

                <p className="pt-1 font-mono text-xs text-[#6E7681]">
                  {item.skills}
                </p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
