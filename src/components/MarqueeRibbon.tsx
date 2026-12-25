const ITEMS = [
  'AI & Machine Learning',
  'Full-Stack Engineering',
  'Computer Vision',
  'Generative AI',
  'Agentic Workflows',
  'Open Source',
  'Delhi, India',
];

export function MarqueeRibbon() {
  const repeated = [...ITEMS, ...ITEMS];

  return (
    <div
      className="marquee-shell overflow-hidden border-t border-b border-[#21262D] bg-[#0B0F14] py-3 sm:py-4 select-none"
      aria-hidden="true"
    >
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center gap-6 pr-6 sm:gap-8 sm:pr-8">
            {repeated.map((text, index) => (
              <span
                key={`${copy}-${index}`}
                className="flex items-center gap-6 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.14em] text-[#8B949E] sm:gap-8 sm:text-xs"
              >
                <span>{text}</span>
                <span className="h-1.5 w-1.5 rounded-[2px] bg-[#26A641]" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
