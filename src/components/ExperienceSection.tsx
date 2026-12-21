import { EXPERIENCE_ITEMS } from '../data/profileData';
import { Reveal } from './Reveal';

export function ExperienceSection() {
  return (
    <section
      id="experience"
      className="mx-auto max-w-6xl border-b border-[#1E2E25] px-6 py-16 lg:px-8 lg:py-24"
    >
      <Reveal>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <p className="font-mono text-xs uppercase tracking-[0.1em] text-[#8FC7A9] lg:col-span-3">
            01. Experience
          </p>
          <div className="space-y-4 lg:col-span-9">
            <h2 className="font-display text-[clamp(2rem,4.5vw,3.6rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[#E6EFEA]">
              Work that moves from idea to impact.
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[#94A89C] sm:text-base">
              Hands-on experience spanning client-facing MERN applications,
              stakeholder discovery, sustainability data, and analytical storytelling.
            </p>
          </div>
        </div>
      </Reveal>

      <div className="mt-14 border-t border-[#1E2E25] lg:ml-[25%]">
        {EXPERIENCE_ITEMS.map((item, index) => (
          <Reveal key={item.company} delayMs={index * 110}>
            <article className="group grid grid-cols-1 gap-4 border-b border-[#1E2E25] py-9 transition-colors hover:bg-[#0E1511]/50 sm:grid-cols-12 sm:gap-8 sm:px-4 sm:-mx-4 sm:rounded-xl">
              <p className="font-mono text-xs uppercase tracking-[0.06em] text-[#7A9183] sm:col-span-4">
                {item.date}
              </p>
              <div className="space-y-3 sm:col-span-8">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#E6EFEA] transition-colors group-hover:text-[#8FC7A9]">
                    {item.role}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#4E9A74]">
                    {item.company}
                  </p>
                </div>
                <ul className="space-y-2 text-sm leading-relaxed text-[#94A89C]">
                  {item.highlights.map((bullet) => (
                    <li key={bullet} className="flex gap-3">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#4E9A74]" aria-hidden="true" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
