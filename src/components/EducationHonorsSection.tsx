import { BadgeCheck } from 'lucide-react';
import { CERTIFICATIONS, EDUCATION } from '../data/profileData';
import { Reveal } from './Reveal';

export function EducationHonorsSection() {
  return (
    <>
      <section
        id="education"
        className="border-b border-[#25543E] bg-[#14392B] text-[#F0F5F2]"
      >
        <div className="mx-auto max-w-6xl px-6 py-16 lg:px-8 lg:py-24">
          <Reveal>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <p className="font-mono text-xs uppercase tracking-[0.1em] text-[#A9CEB8] lg:col-span-3">
                04. Education
              </p>
              <div className="space-y-4 lg:col-span-9">
                <h2 className="font-display text-[clamp(2rem,4.5vw,3.6rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[#F0F5F2]">
                  Learning by building.
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-[#C1D9CB] sm:text-base">
                  A computer science foundation sharpened through applied AI,
                  deep learning, and continual project shipping.
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={110}>
            <div className="mt-12 flex flex-col justify-between gap-4 border-t border-[#3E7059] pt-8 sm:flex-row sm:items-baseline">
              <div className="space-y-2">
                <h3 className="font-display text-2xl font-bold text-[#F0F5F2] sm:text-3xl">
                  {EDUCATION.degree}
                </h3>
                <p className="text-sm text-[#C1D9CB]">{EDUCATION.detail}</p>
              </div>
              <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A9CEB8] whitespace-nowrap shrink-0">
                {EDUCATION.period}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl border-b border-[#1E2E25] px-6 py-16 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <div
              data-cursor="Win"
              className="rounded-2xl border border-[#8FC7A9] bg-[#8FC7A9] p-8 text-[#060C08] transition-transform duration-300 ease-out hover:-rotate-1 hover:scale-[1.015] sm:p-10"
            >
              <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#173526]">
                Hackathon highlight
              </p>
              <p className="mt-4 font-display text-[clamp(2.8rem,5vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
                Semi-finalist
              </p>
              <p className="mt-4 text-sm font-medium text-[#122B1E]">
                Algorand Blockchain competition
              </p>
            </div>
          </Reveal>

          <Reveal delayMs={110} className="lg:col-span-7">
            <div className="space-y-6">
              <p className="font-mono text-xs uppercase tracking-[0.1em] text-[#8FC7A9]">
                05. Certifications
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#E6EFEA] sm:text-4xl">
                Credentials that back the craft.
              </h2>
              <ul className="divide-y divide-[#1E2E25] border-t border-b border-[#1E2E25]">
                {CERTIFICATIONS.map((cert) => (
                  <li
                    key={cert}
                    className="flex items-start gap-3 py-4 text-sm leading-relaxed text-[#C9D5CE]"
                  >
                    <BadgeCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#8FC7A9]"
                      aria-hidden="true"
                    />
                    <span>{cert}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
