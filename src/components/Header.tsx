import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Magnetic } from './MagneticButton';
import { PROFILE } from '../data/profileData';

const NAV_ITEMS = [
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Toolkit', href: '#stack' },
  { label: 'Education', href: '#education' },
  { label: 'Graphs', href: '#activity' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 24);
      if (window.scrollY < 160) {
        setActiveHref('');
      }
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    const sections = NAV_ITEMS.map((item) =>
      document.querySelector(item.href)
    ).filter((el): el is Element => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveHref(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((section) => observer.observe(section));

    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }

    function handleResize() {
      if (window.innerWidth >= 768) {
        setMenuOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [menuOpen]);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-200 backdrop-blur-md ${
        scrolled
          ? 'border-[#30363D] bg-[#0D1117]/95'
          : 'border-[#21262D] bg-[#0D1117]/82'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6 lg:px-8">
        <a
          href="#top"
          data-cursor="Top"
          aria-label="Rishabh Jain — Back to top"
          onClick={() => setMenuOpen(false)}
          className="group inline-flex items-baseline whitespace-nowrap shrink-0 rounded-lg font-display text-xl font-extrabold tracking-tight text-[#E6EDF3] transition-transform duration-200 hover:-translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353]"
        >
          <span>RJ</span>
          <span className="inline-block text-[#39D353] transition-transform duration-300 group-hover:scale-125">
            .
          </span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium text-[#8B949E]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'true' : undefined}
                className={`relative whitespace-nowrap shrink-0 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353] rounded ${
                  isActive
                    ? 'text-[#E6EDF3]'
                    : 'hover:text-[#E6EDF3]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute right-0 -bottom-0.5 left-0 h-[1.5px] origin-left bg-[#39D353] transition-transform duration-200 ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center shrink-0">
          <Magnetic strength={0.2}>
            <a
              href={`mailto:${PROFILE.email}`}
              data-cursor="Email"
              className="btn-offset inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#26A641] bg-[#26A641] px-4 py-2 text-sm font-semibold text-[#0D1117] whitespace-nowrap shrink-0 hover:bg-[#39D353] hover:border-[#39D353] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353]"
            >
              Let’s talk
            </a>
          </Magnetic>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#21262D] text-[#E6EDF3] transition-colors hover:bg-[#161B22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353]"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-[#21262D] bg-[#0D1117]/98 px-4 py-3 sm:px-6">
          <nav aria-label="Mobile" className="flex flex-col gap-0.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeHref === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[44px] items-center justify-between rounded-lg px-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#161B22] text-[#39D353]'
                      : 'text-[#C9D1D9] hover:bg-[#161B22]/60 hover:text-[#E6EDF3]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-[2px] bg-[#39D353]"
                    />
                  )}
                </a>
              );
            })}
            <a
              href={`mailto:${PROFILE.email}`}
              onClick={() => setMenuOpen(false)}
              className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#26A641] px-4 py-2 text-sm font-semibold text-[#0D1117] whitespace-nowrap transition-colors hover:bg-[#39D353]"
            >
              Let’s talk
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
