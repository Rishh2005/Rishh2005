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
      className="marquee-shell overflow-hidden border-t border-b border-[#1E2E25] bg-[#0B110E] py-4 select-none"
      aria-hidden="true"
    >
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center gap-8 pr-8">
            {repeated.map((text, index) => (
              <span
                key={`${copy}-${index}`}
                className="flex items-center gap-8 whitespace-nowrap font-mono text-xs uppercase tracking-[0.14em] text-[#7A9183]"
              >
                <span>{text}</span>
                <span className="h-1 w-1 rounded-full bg-[#4E9A74]" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
