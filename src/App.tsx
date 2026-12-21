import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { StackSection } from './components/StackSection';
import { ProjectsAndActivity } from './components/ProjectsAndActivity';
import { ReadmeModal } from './components/ReadmeModal';
import { PROFILE, SOCIAL_LINKS } from './data/profileData';
import { useGitHubData } from './hooks/useGitHubData';

export function App() {
  const [readmeOpen, setReadmeOpen] = useState(false);
  const { user, repos, languageShares, totalStars, loading, error, retry } =
    useGitHubData(PROFILE.username);

  return (
    <div className="min-h-screen bg-[#080B09] text-[#E6EFEA]">
      <Header />

      <main>
        <Hero
          user={user}
          totalStars={totalStars}
          loading={loading}
          onOpenReadme={() => setReadmeOpen(true)}
        />
        <AboutSection />
        <StackSection />
        <ProjectsAndActivity
          repos={repos}
          languageShares={languageShares}
          loading={loading}
          error={error}
          onRetry={retry}
        />
      </main>

      <footer className="border-t border-[#1E2E25]">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div className="space-y-1">
            <p className="font-display text-sm font-semibold text-[#E6EFEA]">
              {PROFILE.name}
            </p>
            <p className="text-xs text-[#7A9183]">
              {PROFILE.location}
              <span className="mx-2 text-[#3B5244]" aria-hidden="true">
                ·
              </span>
              <a
                href={`mailto:${PROFILE.email}`}
                className="transition-colors hover:text-[#8FC7A9]"
              >
                {PROFILE.email}
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#94A89C]">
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
      </footer>

      <ReadmeModal open={readmeOpen} onClose={() => setReadmeOpen(false)} />
    </div>
  );
}

export default App;
