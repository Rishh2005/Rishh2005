import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CustomCursor } from './components/CustomCursor';
import { ScrollProgress } from './components/ScrollProgress';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MarqueeRibbon } from './components/MarqueeRibbon';
import { ExperienceSection } from './components/ExperienceSection';
import { FeaturedProjectsSection } from './components/FeaturedProjectsSection';
import { StackSection } from './components/StackSection';
import { EducationHonorsSection } from './components/EducationHonorsSection';
import { ProjectsAndActivity } from './components/ProjectsAndActivity';
import { ReadmeModal } from './components/ReadmeModal';
import { Reveal } from './components/Reveal';
import { PROFILE, SOCIAL_LINKS } from './data/profileData';
import { useGitHubData } from './hooks/useGitHubData';

export function App() {
  const [readmeOpen, setReadmeOpen] = useState(false);
  const { user, repos, languageShares, totalStars, loading, error, retry } =
    useGitHubData(PROFILE.username);

  return (
    <div className="relative min-h-screen bg-[#080B09] text-[#E6EFEA]">
      <div
        className="film-grain pointer-events-none fixed inset-0 z-[80] opacity-25"
        aria-hidden="true"
      />
      <ScrollProgress />
      <CustomCursor />
      <Header />

      <main>
        <Hero
          user={user}
          totalStars={totalStars}
          loading={loading}
          onOpenReadme={() => setReadmeOpen(true)}
        />
        <MarqueeRibbon />
        <ExperienceSection />
        <FeaturedProjectsSection />
        <StackSection />
        <EducationHonorsSection />
        <ProjectsAndActivity
          repos={repos}
          languageShares={languageShares}
          loading={loading}
          error={error}
          onRetry={retry}
        />
      </main>

      <footer className="border-t border-[#1E2E25] bg-[#050806]">
        <div className="mx-auto max-w-6xl px-6 pt-16 pb-10 lg:px-8 lg:pt-20">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-8 pb-16 lg:flex-row lg:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.1em] text-[#8FC7A9]">
                  Have a problem worth solving?
                </p>
                <a
                  href={`mailto:${PROFILE.email}`}
                  data-cursor="Email"
                  className="mt-3 block font-display text-[clamp(2.8rem,7vw,6.2rem)] font-extrabold leading-[0.95] tracking-[-0.06em] text-[#E6EFEA] transition-colors hover:text-[#8FC7A9]"
                >
                  Let’s build.
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-5 text-sm text-[#94A89C]">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="transition-colors hover:text-[#E6EFEA]"
                >
                  {PROFILE.email}
                </a>
                <a
                  href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
                  className="transition-colors hover:text-[#E6EFEA]"
                >
                  {PROFILE.phone}
                </a>
              </div>
            </div>
          </Reveal>

          <div className="flex flex-col gap-4 border-t border-[#1E2E25] pt-6 text-xs text-[#7A9183] sm:flex-row sm:items-center sm:justify-between">
            <p>
              © 2026 {PROFILE.name}
              <span className="mx-2 text-[#3B5244]" aria-hidden="true">
                ·
              </span>
              AI, ML &amp; Full-stack engineering
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:text-[#E6EFEA]"
                >
                  {link.label}
                  <ArrowUpRight className="h-3 w-3 opacity-60" aria-hidden="true" />
                </a>
              ))}
              <button
                type="button"
                onClick={() => setReadmeOpen(true)}
                className="whitespace-nowrap text-[#8FC7A9] transition-colors hover:underline underline-offset-4"
              >
                README.md
              </button>
            </div>
          </div>
        </div>
      </footer>

      <ReadmeModal open={readmeOpen} onClose={() => setReadmeOpen(false)} />
    </div>
  );
}

export default App;
