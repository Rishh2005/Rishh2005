import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { CustomCursor } from './components/CustomCursor';
import { ScrollProgress } from './components/ScrollProgress';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { MarqueeRibbon } from './components/MarqueeRibbon';
import { ExperienceSection } from './components/ExperienceSection';
import { FeaturedProjectsSection } from './components/FeaturedProjectsSection';
import { LiveProjectsReel } from './components/LiveProjectsReel';
import { StackSection } from './components/StackSection';
import { EducationHonorsSection } from './components/EducationHonorsSection';
import { ProjectsAndActivity } from './components/ProjectsAndActivity';
import { PortfolioChatbot } from './components/PortfolioChatbot';
import { Reveal } from './components/Reveal';
import { PROFILE, SOCIAL_LINKS } from './data/profileData';
import { useGitHubData } from './hooks/useGitHubData';

export function App() {
  const { user, repos, leetcode, languageShares, totalStars, loading, error, retry } =
    useGitHubData(PROFILE.username);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#0D1117] text-[#E6EDF3]">
      <div
        className="film-grain pointer-events-none fixed inset-0 z-[80] opacity-20"
        aria-hidden="true"
      />
      <ScrollProgress />
      <CustomCursor />
      <Header />

      <main>
        <Hero user={user} leetcode={leetcode} totalStars={totalStars} loading={loading} />
        <MarqueeRibbon />
        <ExperienceSection />
        <FeaturedProjectsSection repos={repos} />
        <LiveProjectsReel repos={repos} />
        <StackSection />
        <EducationHonorsSection />
        <ProjectsAndActivity
          repos={repos}
          leetcode={leetcode}
          languageShares={languageShares}
          loading={loading}
          error={error}
          onRetry={retry}
        />
      </main>

      <footer className="border-t border-[#21262D] bg-[#090D12]">
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16 sm:pb-10 lg:px-8 lg:pt-20">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-6 pb-12 sm:gap-8 sm:pb-16 lg:flex-row lg:items-end">
              <div>
                <p className="font-mono text-xs text-[#39D353]">
                  Have a problem worth solving?
                </p>
                <a
                  href={`mailto:${PROFILE.email}`}
                  data-cursor="Email"
                  className="mt-3 block font-display text-[clamp(2.4rem,9vw,6.2rem)] font-extrabold leading-[0.95] tracking-[-0.06em] text-[#E6EDF3] transition-colors hover:text-[#39D353]"
                >
                  Let’s build.
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#8B949E]">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="break-all transition-colors hover:text-[#E6EDF3]"
                >
                  {PROFILE.email}
                </a>
                <a
                  href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
                  className="whitespace-nowrap transition-colors hover:text-[#E6EDF3] tabular-nums"
                >
                  {PROFILE.phone}
                </a>
              </div>
            </div>
          </Reveal>

          <div className="flex flex-col gap-4 border-t border-[#21262D] pt-6 text-xs text-[#8B949E] sm:flex-row sm:items-center sm:justify-between">
            <p>
              © 2026 {PROFILE.name}
              <span className="mx-2 text-[#30363D]" aria-hidden="true">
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
                  className="inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:text-[#E6EDF3]"
                >
                  {link.label}
                  <ArrowUpRight className="h-3 w-3 opacity-60" aria-hidden="true" />
                </a>
              ))}
              <a
                href="#top"
                data-cursor="Top"
                className="inline-flex items-center gap-1 whitespace-nowrap text-[#39D353] transition-colors hover:text-[#56D364]"
              >
                Top
                <ArrowUp className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </footer>
      <PortfolioChatbot />
    </div>
  );
}

export default App;
