import { useState } from 'react';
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

  return (
    <header className="sticky top-0 z-50 border-b border-[#1E2E25] bg-[#080B09]/88 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:px-8">
        <a
          href="#top"
          data-cursor="Top"
          className="font-display text-lg font-extrabold tracking-tight text-[#E6EFEA] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FC7A9] rounded"
        >
          RJ<span className="text-[#8FC7A9]">.</span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#94A89C]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#E6EFEA] hover:underline underline-offset-8 decoration-[#8FC7A9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FC7A9] rounded"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center shrink-0">
          <Magnetic strength={0.2}>
            <a
              href={`mailto:${PROFILE.email}`}
              data-cursor="Email"
              className="btn-offset inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#4E9A74] bg-[#4E9A74] px-4 py-2 text-sm font-semibold text-[#060C08] whitespace-nowrap shrink-0 hover:bg-[#8FC7A9] hover:border-[#8FC7A9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FC7A9]"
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
          className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#1E2E25] text-[#E6EFEA] transition-colors hover:bg-[#0E1511] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8FC7A9]"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-[#1E2E25] bg-[#080B09] px-6 py-4">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center text-sm font-medium text-[#C9D5CE] transition-colors hover:text-[#E6EFEA]"
              >
                {item.label}
              </a>
            ))}
            <a
              href={`mailto:${PROFILE.email}`}
              onClick={() => setMenuOpen(false)}
              className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#4E9A74] px-4 py-2 text-sm font-semibold text-[#060C08] whitespace-nowrap"
            >
              Let’s talk
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
