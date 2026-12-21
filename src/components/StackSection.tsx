import { useState } from 'react';
import { STACK_CATEGORIES } from '../data/profileData';
import { Reveal } from './Reveal';

export function StackSection() {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const visibleCategories =
    activeCategory === 'all'
      ? STACK_CATEGORIES
      : STACK_CATEGORIES.filter((category) => category.id === activeCategory);

  function handleSpotlightMove(event: React.MouseEvent<HTMLDivElement>) {
    const node = event.currentTarget;
    const rect = node.getBoundingClientRect();
    node.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
    node.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`);
  }

  return (
    <section
      id="stack"
      className="mx-auto max-w-6xl border-b border-[#1E2E25] px-6 py-16 lg:px-8 lg:py-24"
    >
      <Reveal>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.1em] text-[#8FC7A9]">
              03. Toolkit
            </p>
            <h2 className="font-display text-[clamp(2rem,4.5vw,3.4rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[#E6EFEA]">
              From model to interface.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter toolkit by domain"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-[#1E2E25] bg-[#0E1511] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FC7A9] ${
                activeCategory === 'all'
                  ? 'bg-[#4E9A74] text-[#060C08]'
                  : 'text-[#94A89C] hover:text-[#E6EFEA]'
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
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FC7A9] ${
                    isSelected
                      ? 'bg-[#4E9A74] text-[#060C08]'
                      : 'text-[#94A89C] hover:text-[#E6EFEA]'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[#1E2E25] bg-[#1E2E25] md:grid-cols-2">
        {visibleCategories.map((category, index) => (
          <Reveal key={category.id} delayMs={index * 70}>
            <div
              onMouseMove={handleSpotlightMove}
              className="spotlight-card flex h-full flex-col justify-between bg-[#0B100D] p-8 transition-colors hover:bg-[#0E1511]"
            >
              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-xl font-bold text-[#E6EFEA]">
                    {category.title}
                  </h3>
                  <span className="font-mono text-xs text-[#5E7366] tabular-nums">
                    {category.items.length}
                  </span>
                </div>
                <p className="text-sm text-[#7A9183]">{category.summary}</p>
              </div>
              <p className="mt-8 text-sm leading-relaxed text-[#C9D5CE]">
                {category.items.join(' · ')}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
