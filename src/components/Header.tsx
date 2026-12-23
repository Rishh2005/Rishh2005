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

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-200 backdrop-blur-md ${
        scrolled
          ? 'border-[#30363D] bg-[#0D1117]/95'
          : 'border-[#21262D] bg-[#0D1117]/82'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:px-8">
        <a
          href="#top"
          data-cursor="Top"
          className="font-display text-lg font-extrabold tracking-tight text-[#E6EDF3] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353] rounded"
        >
          RJ<span className="text-[#39D353]">.</span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#8B949E]"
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
          className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#21262D] text-[#E6EDF3] transition-colors hover:bg-[#161B22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353]"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-[#21262D] bg-[#0D1117] px-6 py-4">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center text-sm font-medium text-[#C9D1D9] transition-colors hover:text-[#E6EDF3]"
              >
                {item.label}
              </a>
            ))}
            <a
              href={`mailto:${PROFILE.email}`}
              onClick={() => setMenuOpen(false)}
              className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#26A641] px-4 py-2 text-sm font-semibold text-[#0D1117] whitespace-nowrap"
            >
              Let’s talk
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
