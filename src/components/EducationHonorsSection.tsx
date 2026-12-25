import { BadgeCheck } from 'lucide-react';
import { CERTIFICATIONS, EDUCATION, HONORS } from '../data/profileData';
import { Reveal } from './Reveal';

export function EducationHonorsSection() {
  return (
    <>
      <section
        id="education"
        className="border-b border-[#006D32] bg-[#0E4429] text-[#E6EDF3]"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <Reveal>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <p className="font-mono text-xs text-[#56D364] lg:col-span-3">
                04. Education
              </p>
              <div className="space-y-4 lg:col-span-9">
                <h2 className="font-display text-[clamp(2rem,4.5vw,3.6rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[#E6EDF3]">
                  Learning by building.
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-[#C2E0CE] sm:text-base">
                  {EDUCATION.school}
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={110}>
            <div className="mt-12 space-y-6 border-t border-[#26A641]/45 pt-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-baseline">
                <div className="space-y-1.5">
                  <h3 className="font-display text-2xl font-bold text-[#E6EDF3] sm:text-3xl">
                    {EDUCATION.degree}
                  </h3>
                  <p className="text-sm text-[#C2E0CE]">
                    {EDUCATION.specialization}
                    <span className="mx-2 opacity-60" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono text-[#E6EDF3]">
                      CGPA {EDUCATION.cgpa}
                    </span>
                  </p>
                </div>
                <p className="font-mono text-xs text-[#56D364] whitespace-nowrap shrink-0 tabular-nums">
                  {EDUCATION.period}
                </p>
              </div>

              <p className="text-xs leading-relaxed text-[#B4D6C2]">
                <span className="font-semibold text-[#E6EDF3]">Coursework: </span>
                {EDUCATION.coursework.join(' · ')}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl border-b border-[#21262D] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-start gap-8 sm:gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <div
              data-cursor="Top 2"
              className="card-sheen w-full overflow-hidden rounded-2xl border border-[#39D353] bg-[#39D353] p-6 text-[#0D1117] shadow-[0_24px_60px_-28px_rgba(57,211,83,0.55)] transition-transform duration-300 ease-out hover:-rotate-1 hover:scale-[1.015] sm:p-8 lg:p-9"
            >
              <p className="font-mono text-xs font-medium text-[#0E4429]">
                GSSoC 2026 · AI Agent Track
              </p>
              <p className="mt-3 font-display text-[clamp(2rem,3.6vw,3.35rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-balance break-words">
                Top 2 National
              </p>
              <p className="mt-3 text-sm font-medium leading-relaxed text-[#0A2F1C]">
                Ranked among 5,000 participants for building stateful AI workflows
              </p>
            </div>
          </Reveal>

          <Reveal delayMs={110} className="lg:col-span-7">
            <div className="space-y-10">
              <div className="space-y-5">
                <p className="font-mono text-xs text-[#39D353]">
                  05. Honors &amp; Leadership
                </p>
                <div className="divide-y divide-[#21262D] border-t border-b border-[#21262D]">
                  {HONORS.map((honor) => (
                    <div
                      key={honor.title}
                      className="group py-4 transition-transform duration-200 hover:translate-x-1"
                    >
                      <h3 className="font-display text-base font-bold text-[#E6EDF3] transition-colors group-hover:text-[#39D353]">
                        {honor.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#8B949E]">
                        {honor.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-mono text-xs text-[#8B949E]">
                  Certifications
                </h3>
                <ul className="divide-y divide-[#21262D] border-t border-b border-[#21262D]">
                  {CERTIFICATIONS.map((cert) => (
                    <li
                      key={cert}
                      className="flex items-start gap-3 py-3.5 text-sm leading-relaxed text-[#C9D1D9] transition-transform duration-200 hover:translate-x-1 hover:text-[#E6EDF3]"
                    >
                      <BadgeCheck
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#39D353]"
                        aria-hidden="true"
                      />
                      <span>{cert}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
