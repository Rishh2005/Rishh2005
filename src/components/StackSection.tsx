import { useEffect, useRef, useState } from 'react';
import { animate, stagger } from 'animejs';
import { STACK_CATEGORIES } from '../data/profileData';
import { Reveal } from './Reveal';

export function StackSection() {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const gridRef = useRef<HTMLDivElement>(null);
  const didMountRef = useRef(false);

  const visibleCategories =
    activeCategory === 'all'
      ? STACK_CATEGORIES
      : STACK_CATEGORIES.filter((category) => category.id === activeCategory);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    if (!gridRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cards = gridRef.current.querySelectorAll('.stack-card');
    if (cards.length === 0) return;
    const anim = animate(cards, {
      opacity: [0, 1],
      translateY: [12, 0],
      delay: stagger(50),
      duration: 380,
      ease: 'outExpo',
    });
    return () => {
      anim.revert();
    };
  }, [activeCategory]);

  function handleSpotlightMove(event: React.MouseEvent<HTMLDivElement>) {
    const node = event.currentTarget;
    const rect = node.getBoundingClientRect();
    node.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
    node.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`);
  }

  return (
    <section
      id="stack"
      className="mx-auto max-w-6xl border-b border-[#21262D] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24"
    >
      <Reveal>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl space-y-3">
            <p className="font-mono text-xs text-[#39D353]">
              03. Toolkit
            </p>
            <h2 className="font-display text-[clamp(2rem,4.5vw,3.4rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[#E6EDF3]">
              From model to interface.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter toolkit by domain"
            className="flex max-w-full flex-wrap items-center gap-1 self-start rounded-xl border border-[#21262D] bg-[#161B22] p-1 lg:self-end"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353] sm:min-h-[36px] ${
                activeCategory === 'all'
                  ? 'bg-[#26A641] text-[#0D1117]'
                  : 'text-[#8B949E] hover:text-[#E6EDF3]'
              }`}
            >
              All
            </button>
            {STACK_CATEGORIES.map((category) => {
              const isSelected = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(category.id)}
                  className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353] sm:min-h-[36px] ${
                    isSelected
                      ? 'bg-[#26A641] text-[#0D1117]'
                      : 'text-[#8B949E] hover:text-[#E6EDF3]'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      <div
        ref={gridRef}
        className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[#21262D] bg-[#21262D] sm:mt-12 md:grid-cols-2"
      >
        {visibleCategories.map((category, index) => (
          <Reveal key={category.id} delayMs={index * 70}>
            <div
              onMouseMove={handleSpotlightMove}
              className="stack-card spotlight-card card-sheen flex h-full flex-col justify-between bg-[#0D1117] p-5 transition-colors hover:bg-[#161B22] sm:p-8"
            >
              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-lg font-bold text-[#E6EDF3] sm:text-xl">
                    {category.title}
                  </h3>
                  <span className="font-mono text-xs text-[#6E7681] tabular-nums">
                    {category.items.length}
                  </span>
                </div>
                <p className="text-sm text-[#8B949E]">{category.summary}</p>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-[#C9D1D9] sm:mt-8">
                {category.items.join(' · ')}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
