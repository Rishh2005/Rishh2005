import { FOCUS_ITEMS, PROFILE, QUICK_HIGHLIGHTS } from '../data/profileData';

export function AboutSection() {
  return (
    <section
      id="about"
      className="mx-auto max-w-6xl border-b border-[#1E2E25] px-6 py-16 lg:px-8 lg:py-24"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="flex flex-col justify-between gap-8 lg:col-span-5">
          <div className="space-y-4">
            <p className="text-xs font-medium text-[#8FC7A9]">About</p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#E6EFEA] sm:text-4xl">
              Simple copy, matched colors, working graphs.
            </h2>
            <p className="text-sm leading-relaxed text-[#94A89C]">
              {PROFILE.funFact} The updated README drops the emoji wall, cheesy
              GIF, and rainbow badges in favor of a muted emerald palette pulled
              straight from your profile photo.
            </p>
          </div>

          <div className="space-y-4 border-t border-[#1E2E25] pt-5">
            <p className="text-xs font-medium text-[#7A9183]">
              Palette matched to PFP
            </p>
            <div className="flex items-center gap-3">
              {[
                { hex: '#080B09', name: 'Canvas' },
                { hex: '#0E1511', name: 'Surface' },
                { hex: '#1E2E25', name: 'Border' },
                { hex: '#4E9A74', name: 'Accent' },
                { hex: '#8FC7A9', name: 'Highlight' },
              ].map((swatch) => (
                <div key={swatch.hex} className="space-y-1.5">
                  <svg
                    viewBox="0 0 40 24"
                    className="h-6 w-10 rounded border border-[#1E2E25]"
                    aria-hidden="true"
                  >
                    <rect width="40" height="24" fill={swatch.hex} />
                  </svg>
                  <p className="font-mono text-[10px] text-[#7A9183]">
                    {swatch.hex}
                  </p>
                </div>
              ))}
            </div>
            <p className="pt-2 text-xs text-[#687D70]">
              {QUICK_HIGHLIGHTS.join(' · ')}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center lg:col-span-7">
          <div className="divide-y divide-[#1E2E25] border-t border-b border-[#1E2E25]">
            {FOCUS_ITEMS.map((item) => (
              <article
                key={item.number}
                className="grid grid-cols-1 gap-3 py-7 sm:grid-cols-12 sm:items-baseline"
              >
                <span className="font-mono text-sm text-[#8FC7A9] tabular-nums sm:col-span-2">
                  {item.number}.
                </span>
                <h3 className="font-display text-lg font-semibold text-[#E6EFEA] sm:col-span-4">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#94A89C] sm:col-span-6">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
