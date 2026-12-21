import { useState } from 'react';
import { STACK_CATEGORIES } from '../data/profileData';

export function StackSection() {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const visibleCategories =
    activeCategory === 'all'
      ? STACK_CATEGORIES
      : STACK_CATEGORIES.filter((category) => category.id === activeCategory);

  return (
    <section
      id="stack"
      className="mx-auto max-w-6xl border-b border-[#1E2E25] px-6 py-16 lg:px-8 lg:py-24"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl space-y-3">
          <p className="text-xs font-medium text-[#8FC7A9]">Tech Stack</p>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#E6EFEA] sm:text-4xl">
            Tools and frameworks across AI, web, and systems.
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Filter tech stack by domain"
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

      <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
        {visibleCategories.map((category) => (
          <div
            key={category.id}
            className="flex flex-col justify-between border-t border-[#1E2E25] pt-6"
          >
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-lg font-semibold text-[#E6EFEA]">
                  {category.title}
                </h3>
                <span className="font-mono text-xs text-[#5E7366] tabular-nums shrink-0">
                  {category.items.length}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[#7A9183]">
                {category.summary}
              </p>
            </div>

            <ul className="mt-6 divide-y divide-[#15201A] border-t border-[#15201A]">
              {category.items.map((item) => (
                <li
                  key={item}
                  className="py-2.5 text-sm font-medium text-[#C9D5CE]"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
