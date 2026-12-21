import { ArrowUpRight, Factory, HeartPulse, Sprout } from 'lucide-react';
import { FEATURED_PROJECTS } from '../data/profileData';
import { Reveal } from './Reveal';

const ICONS = [Factory, Sprout, HeartPulse];

export function FeaturedProjectsSection() {
  function handleSpotlightMove(event: React.MouseEvent<HTMLAnchorElement>) {
    const node = event.currentTarget;
    const rect = node.getBoundingClientRect();
    node.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
    node.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`);
  }

  return (
    <section
      id="projects"
      className="mx-auto max-w-6xl border-b border-[#21262D] px-6 py-16 lg:px-8 lg:py-24"
    >
      <Reveal>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <p className="font-mono text-xs uppercase tracking-[0.1em] text-[#39D353] lg:col-span-3">
            02. Selected Work
          </p>
          <div className="space-y-4 lg:col-span-9">
            <h2 className="font-display text-[clamp(2rem,4.5vw,3.6rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[#E6EDF3]">
              Systems for planet and people.
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[#8B949E] sm:text-base">
              Featured builds combining full-stack engineering with machine
              learning, environmental intelligence, and accessible healthcare.
            </p>
          </div>
        </div>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {FEATURED_PROJECTS.map((project, index) => {
          const Icon = ICONS[index] ?? Factory;
          const spanClass =
            index === 2 ? 'lg:col-start-3 lg:col-span-8' : 'lg:col-span-6';

          return (
            <Reveal key={project.title} delayMs={index * 100} className={spanClass}>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="View"
                onMouseMove={handleSpotlightMove}
                className="spotlight-card group flex min-h-[300px] h-full flex-col justify-between rounded-2xl border border-[#21262D] bg-[#161B22] p-7 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#39D353] hover:bg-[#E6EDF3] hover:text-[#0D1117] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353]"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#39D353] transition-colors group-hover:text-[#006D32]">
                    {project.category}
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#30363D] text-[#39D353] transition-colors group-hover:border-[#0D1117]/20 group-hover:bg-[#0D1117] group-hover:text-[#39D353]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>

                <div className="mt-12 space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-2xl font-bold tracking-tight text-[#E6EDF3] transition-colors group-hover:text-[#0D1117] sm:text-3xl">
                      {project.title}
                    </h3>
                    <ArrowUpRight
                      className="h-5 w-5 shrink-0 text-[#6E7681] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-[#0D1117]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-sm leading-relaxed text-[#8B949E] transition-colors group-hover:text-[#24292F]">
                    {project.description}
                  </p>
                  <p className="pt-2 font-mono text-xs text-[#6E7681] transition-colors group-hover:text-[#006D32]">
                    {project.tags.join(' · ')}
                  </p>
                </div>
              </a>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
