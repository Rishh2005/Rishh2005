import { useEffect, useRef, useState } from 'react';
import { animate, stagger, type JSAnimation } from 'animejs';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  FastForward,
  Maximize2,
  Pause,
  Play,
  Rewind,
  X,
} from 'lucide-react';
import { LIVE_PROJECTS, type LiveProject } from '../data/profileData';
import type { GitHubRepo } from '../hooks/useGitHubData';
import { Reveal } from './Reveal';

interface LiveProjectsReelProps {
  repos?: GitHubRepo[];
}

type DeckSpeed = 0.6 | 1 | 1.8;

const SPEED_OPTIONS: { value: DeckSpeed; label: string }[] = [
  { value: 0.6, label: 'Slow' },
  { value: 1, label: '1x' },
  { value: 1.8, label: 'Fast' },
];

function TapeSpool({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <circle cx="20" cy="20" r="18" stroke="#30363D" strokeWidth="1.5" fill="#0D1117" />
      <circle cx="20" cy="20" r="13" stroke="#26A641" strokeWidth="1" strokeDasharray="3 3" />
      <circle cx="20" cy="20" r="6" stroke="#39D353" strokeWidth="1.5" fill="#161B22" />
      <rect x="18.6" y="4.5" width="2.8" height="5.5" rx="1" fill="#39D353" />
      <rect x="18.6" y="30" width="2.8" height="5.5" rx="1" fill="#39D353" />
      <rect x="4.5" y="18.6" width="5.5" height="2.8" rx="1" fill="#26A641" />
      <rect x="30" y="18.6" width="5.5" height="2.8" rx="1" fill="#26A641" />
    </svg>
  );
}

function SprocketStrip() {
  return (
    <div
      className="flex h-5 items-center justify-around border-[#21262D] bg-[#0B0F14] px-2"
      aria-hidden="true"
    >
      {Array.from({ length: 10 }).map((_, index) => (
        <span
          key={index}
          className="h-2 w-4 rounded-[2px] border border-[#21262D] bg-[#161B22]"
        />
      ))}
    </div>
  );
}

function PosterScreen({
  project,
  compact = true,
}: {
  project: LiveProject;
  compact?: boolean;
}) {
  const isScreener = project.id === 'candidate-screener';
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0D1117] p-5 text-left">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-[10px] text-[#39D353]">
            {project.category} · {project.language}
          </p>
          <p
            className={`font-display font-bold tracking-tight text-[#E6EDF3] ${
              compact ? 'text-xl' : 'text-3xl sm:text-4xl'
            }`}
          >
            {project.title}
          </p>
        </div>
        <span className="font-mono text-xs text-[#6E7681] tabular-nums">
          {project.track}
        </span>
      </div>

      {isScreener ? (
        <div className="my-2 grid grid-cols-4 items-end gap-2 opacity-90" aria-hidden="true">
          <div className="h-8 rounded bg-[#0E4429]" />
          <div className="h-14 rounded bg-[#006D32]" />
          <div className="h-11 rounded bg-[#26A641]" />
          <div className="h-16 rounded bg-[#39D353]" />
        </div>
      ) : (
        <div className="my-2 flex items-center gap-3 opacity-90" aria-hidden="true">
          <div className="h-12 w-12 rounded-xl border border-[#26A641]/60 bg-[#0E4429]" />
          <div className="flex-1 space-y-2">
            <div className="h-2.5 w-3/4 rounded bg-[#26A641]" />
            <div className="h-2 w-1/2 rounded bg-[#006D32]" />
          </div>
        </div>
      )}

      <p
        className={`text-[#8B949E] ${
          compact ? 'text-xs leading-snug line-clamp-2' : 'max-w-lg text-sm leading-relaxed'
        }`}
      >
        {project.tagline ?? project.domain}
      </p>
    </div>
  );
}

function LiveScreenCard({
  project,
  repoStars,
  shouldMountFrame,
  onSelect,
}: {
  project: LiveProject;
  repoStars: number | null;
  shouldMountFrame: boolean;
  onSelect: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const isPoster = project.previewMode === 'poster' || failed;

  return (
    <article className="group flex w-[278px] shrink-0 flex-col overflow-hidden rounded-xl border border-[#30363D] bg-[#161B22] transition-colors duration-200 hover:border-[#39D353] sm:w-[330px] md:w-[390px]">
      <SprocketStrip />

      <div className="flex items-center justify-between gap-2 border-t border-b border-[#21262D] bg-[#0D1117] px-3 py-2">
        <span className="font-mono text-[11px] text-[#8B949E] truncate">
          {project.domain}
        </span>
        <span className="font-mono text-[11px] text-[#39D353] whitespace-nowrap shrink-0 tabular-nums">
          {project.track} · Live
        </span>
      </div>

      <button
        type="button"
        onClick={onSelect}
        data-cursor="Preview"
        aria-label={`Open preview of ${project.title}`}
        className="relative h-[156px] w-full overflow-hidden bg-[#0D1117] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#39D353] sm:h-[186px] md:h-[219px]"
      >
        {isPoster || !shouldMountFrame ? (
          <PosterScreen project={project} compact />
        ) : (
          <>
            {!loaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0D1117] px-4 text-center">
                <span className="font-display text-lg font-bold text-[#E6EDF3]">
                  {project.title}
                </span>
                <span className="font-mono text-xs text-[#6E7681]">
                  Loading live screen…
                </span>
              </div>
            )}

            <iframe
              src={project.liveUrl}
              title={`${project.title} live preview`}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin"
              referrerPolicy="no-referrer"
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
              tabIndex={-1}
              className={`pointer-events-none absolute top-0 left-0 h-[720px] w-[1280px] origin-top-left scale-[0.2172] border-0 bg-[#0D1117] transition-opacity duration-300 sm:scale-[0.2578] md:scale-[0.3047] ${
                loaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1117]/65 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
        <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg border border-[#39D353]/70 bg-[#0D1117]/90 px-2.5 py-1 font-mono text-[11px] font-medium text-[#39D353] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <Maximize2 className="h-3 w-3" aria-hidden="true" />
          {isPoster ? 'Inspect' : 'Interact'}
        </span>
      </button>

      <div className="flex items-center justify-between gap-3 border-t border-[#21262D] px-4 py-3">
        <div className="min-w-0">
          <h3 className="font-display text-base font-bold text-[#E6EDF3] truncate">
            {project.title}
          </h3>
          <p className="font-mono text-[11px] text-[#8B949E] truncate tabular-nums">
            {project.category}
            <span className="mx-1.5 text-[#30363D]" aria-hidden="true">·</span>
            {project.language}
            {repoStars !== null && repoStars > 0 && (
              <>
                <span className="mx-1.5 text-[#30363D]" aria-hidden="true">·</span>
                {repoStars} {repoStars === 1 ? 'star' : 'stars'}
              </>
            )}
          </p>
        </div>

        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${project.title} in a new tab`}
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-[#30363D] bg-[#0D1117] px-2.5 py-1.5 text-xs font-medium text-[#C9D1D9] whitespace-nowrap transition-colors hover:border-[#39D353] hover:text-[#39D353]"
        >
          Open
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <SprocketStrip />
    </article>
  );
}

export function LiveProjectsReel({ repos = [] }: LiveProjectsReelProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const leftSpoolRef = useRef<HTMLDivElement>(null);
  const rightSpoolRef = useRef<HTMLDivElement>(null);
  const eqRef = useRef<HTMLDivElement>(null);

  const tapeAnimRef = useRef<JSAnimation | null>(null);
  const spoolAnimsRef = useRef<JSAnimation[]>([]);
  const eqAnimRef = useRef<JSAnimation | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [speed, setSpeed] = useState<DeckSpeed>(1);
  const [activeModalIndex, setActiveModalIndex] = useState<number | null>(null);
  const [modalLoaded, setModalLoaded] = useState(false);
  const [shouldMountFrames, setShouldMountFrames] = useState(false);

  const effectivelyPlaying = isPlaying && !isHoverPaused && activeModalIndex === null;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (typeof IntersectionObserver === 'undefined') {
      setShouldMountFrames(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMountFrames(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const track = trackRef.current;
    const leftSpool = leftSpoolRef.current;
    const rightSpool = rightSpoolRef.current;
    const eqContainer = eqRef.current;

    if (track) {
      tapeAnimRef.current = animate(track, {
        translateX: ['0%', '-50%'],
        duration: 58000,
        ease: 'linear',
        loop: true,
      });
    }

    const spools: JSAnimation[] = [];
    if (leftSpool) {
      spools.push(
        animate(leftSpool, {
          rotate: 360,
          duration: 5200,
          ease: 'linear',
          loop: true,
        })
      );
    }
    if (rightSpool) {
      spools.push(
        animate(rightSpool, {
          rotate: 360,
          duration: 4400,
          ease: 'linear',
          loop: true,
        })
      );
    }
    spoolAnimsRef.current = spools;

    if (eqContainer) {
      const bars = eqContainer.querySelectorAll('.eq-bar');
      if (bars.length > 0) {
        eqAnimRef.current = animate(bars, {
          scaleY: [0.25, 1, 0.4, 0.85, 0.25],
          duration: 1100,
          delay: stagger(95, { from: 'center' }),
          ease: 'inOutSine',
          loop: true,
        });
      }
    }

    return () => {
      tapeAnimRef.current?.revert();
      spoolAnimsRef.current.forEach((anim) => anim.revert());
      eqAnimRef.current?.revert();
    };
  }, []);

  useEffect(() => {
    const rate = speed;
    const reversed = direction === -1;

    const tape = tapeAnimRef.current;
    if (tape) {
      tape.speed = rate;
      if (tape.reversed !== reversed) {
        tape.reverse();
      }
      if (effectivelyPlaying) {
        tape.play();
      } else {
        tape.pause();
      }
    }

    spoolAnimsRef.current.forEach((spool) => {
      spool.speed = rate;
      if (spool.reversed !== reversed) {
        spool.reverse();
      }
      if (effectivelyPlaying) {
        spool.play();
      } else {
        spool.pause();
      }
    });

    const eq = eqAnimRef.current;
    if (eq) {
      eq.speed = Math.max(0.75, rate);
      if (effectivelyPlaying) {
        eq.play();
      } else {
        eq.pause();
      }
    }
  }, [effectivelyPlaying, speed, direction]);

  useEffect(() => {
    if (activeModalIndex === null) return;
    setModalLoaded(false);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setActiveModalIndex(null);
      } else if (event.key === 'ArrowRight') {
        setActiveModalIndex((prev) =>
          prev === null ? null : (prev + 1) % LIVE_PROJECTS.length
        );
      } else if (event.key === 'ArrowLeft') {
        setActiveModalIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + LIVE_PROJECTS.length) % LIVE_PROJECTS.length
        );
      }
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeModalIndex]);

  function getStars(repoName?: string): number | null {
    if (!repoName) return null;
    const match = repos.find(
      (repo) => repo.name.toLowerCase() === repoName.toLowerCase()
    );
    return match ? match.stargazers_count : null;
  }

  const duplicatedProjects = [...LIVE_PROJECTS, ...LIVE_PROJECTS];
  const activeProject =
    activeModalIndex !== null ? LIVE_PROJECTS[activeModalIndex] : null;

  return (
    <section
      ref={sectionRef}
      id="live-reel"
      className="border-b border-[#21262D] bg-[#0B0F14] py-12 sm:py-16 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <p className="font-mono text-xs text-[#39D353]">
                Live Deployments · Cassette Reel
              </p>
              <h2 className="font-display text-[clamp(2rem,4.5vw,3.4rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[#E6EDF3]">
                Working apps on tape.
              </h2>
              <p className="text-sm leading-relaxed text-[#8B949E] sm:text-base">
                Real deployed screens scrolling on a continuous magnetic tape. Hover to pause, use the deck controls, or tap any frame to interact live.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start rounded-xl border border-[#21262D] bg-[#161B22] px-4 py-2.5 lg:self-end shrink-0">
              <div ref={leftSpoolRef} className="h-8 w-8 shrink-0">
                <TapeSpool className="h-8 w-8" />
              </div>

              <div
                ref={eqRef}
                className="flex h-6 items-end gap-[3px] px-1"
                aria-hidden="true"
              >
                {Array.from({ length: 7 }).map((_, index) => (
                  <span
                    key={index}
                    className="eq-bar h-full w-[3px] origin-bottom rounded-full bg-[#39D353]"
                  />
                ))}
              </div>

              <div ref={rightSpoolRef} className="h-8 w-8 shrink-0">
                <TapeSpool className="h-8 w-8" />
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#21262D] bg-[#161B22] px-3 py-3 sm:px-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setDirection(-1);
                setIsPlaying(true);
              }}
              aria-pressed={isPlaying && direction === -1}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353] sm:min-h-[38px] sm:px-3 ${
                isPlaying && direction === -1
                  ? 'border-[#26A641] bg-[#0E4429] text-[#39D353]'
                  : 'border-[#21262D] bg-[#0D1117] text-[#C9D1D9] hover:border-[#30363D] hover:text-[#E6EDF3]'
              }`}
            >
              <Rewind className="h-3.5 w-3.5" aria-hidden="true" />
              Rewind
            </button>

            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-pressed={isPlaying}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#26A641] bg-[#26A641] px-3.5 py-1.5 text-xs font-semibold text-[#0D1117] whitespace-nowrap shrink-0 transition-colors hover:border-[#39D353] hover:bg-[#39D353] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353] sm:min-h-[38px] sm:px-4"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Play
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setDirection(1);
                setIsPlaying(true);
              }}
              aria-pressed={isPlaying && direction === 1}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353] sm:min-h-[38px] sm:px-3 ${
                isPlaying && direction === 1
                  ? 'border-[#26A641] bg-[#0E4429] text-[#39D353]'
                  : 'border-[#21262D] bg-[#0D1117] text-[#C9D1D9] hover:border-[#30363D] hover:text-[#E6EDF3]'
              }`}
            >
              Forward
              <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div
              role="group"
              aria-label="Tape playback speed"
              className="flex items-center gap-1 rounded-lg border border-[#21262D] bg-[#0D1117] p-1"
            >
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSpeed(opt.value)}
                  aria-pressed={speed === opt.value}
                  className={`min-h-[34px] rounded-md px-2.5 py-1 font-mono text-xs whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353] sm:min-h-[30px] ${
                    speed === opt.value
                      ? 'bg-[#21262D] text-[#39D353]'
                      : 'text-[#8B949E] hover:text-[#E6EDF3]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <span className="hidden font-mono text-xs text-[#8B949E] tabular-nums sm:inline">
              {LIVE_PROJECTS.length} live apps
            </span>
          </div>
        </div>
      </div>

      <div
        className="relative mt-8 overflow-hidden"
        onMouseEnter={() => setIsHoverPaused(true)}
        onMouseLeave={() => setIsHoverPaused(false)}
      >
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-[#0B0F14] to-transparent sm:w-20"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-[#0B0F14] to-transparent sm:w-20"
          aria-hidden="true"
        />

        <div
          ref={trackRef}
          className="flex w-max gap-4 px-4 will-change-transform sm:gap-5 sm:px-5 md:gap-6 md:px-6"
        >
          {duplicatedProjects.map((project, index) => (
            <LiveScreenCard
              key={`${project.id}-${index}`}
              project={project}
              repoStars={getStars(project.repoName)}
              shouldMountFrame={shouldMountFrames}
              onSelect={() => setActiveModalIndex(index % LIVE_PROJECTS.length)}
            />
          ))}
        </div>
      </div>

      <div className="mx-auto mt-6 flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#8B949E]">
          {LIVE_PROJECTS.map((project, index) => (
            <button
              key={project.id}
              type="button"
              onClick={() => setActiveModalIndex(index)}
              className="inline-flex min-h-[32px] items-center gap-1.5 font-mono whitespace-nowrap transition-colors hover:text-[#39D353] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353] rounded"
            >
              <span className="text-[#6E7681]">{project.track}</span>
              <span>{project.title}</span>
            </button>
          ))}
        </div>
      </div>

      {activeProject && activeModalIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeProject.title} live interactive preview`}
          onClick={() => setActiveModalIndex(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#090D12]/85 p-2.5 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="flex h-[90dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#30363D] bg-[#0D1117] sm:h-[86vh]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#21262D] bg-[#161B22] px-3.5 py-3 sm:px-5">
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[11px] text-[#39D353] truncate tabular-nums sm:text-xs">
                  {activeProject.track} · {activeProject.category} · {activeProject.domain}
                </p>
                <h3 className="font-display text-base font-bold text-[#E6EDF3] truncate sm:text-lg">
                  {activeProject.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setActiveModalIndex(
                      (activeModalIndex - 1 + LIVE_PROJECTS.length) %
                        LIVE_PROJECTS.length
                    )
                  }
                  aria-label="Previous live project"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#30363D] bg-[#0D1117] text-[#C9D1D9] transition-colors hover:border-[#39D353] hover:text-[#E6EDF3]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveModalIndex(
                      (activeModalIndex + 1) % LIVE_PROJECTS.length
                    )
                  }
                  aria-label="Next live project"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#30363D] bg-[#0D1117] text-[#C9D1D9] transition-colors hover:border-[#39D353] hover:text-[#E6EDF3]"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                {activeProject.repoUrl && (
                  <a
                    href={activeProject.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-1.5 text-xs font-medium text-[#C9D1D9] whitespace-nowrap transition-colors hover:border-[#39D353] hover:text-[#E6EDF3]"
                  >
                    Source
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#26A641] px-3 py-1.5 text-xs font-semibold text-[#0D1117] whitespace-nowrap transition-colors hover:bg-[#39D353]"
                >
                  Open Site
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => setActiveModalIndex(null)}
                  aria-label="Close live preview"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#30363D] bg-[#0D1117] text-[#C9D1D9] transition-colors hover:border-[#39D353] hover:text-[#E6EDF3]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="relative flex-1 bg-[#0D1117]">
              {activeProject.previewMode === 'poster' ? (
                <div className="flex h-full flex-col items-center justify-center p-6 sm:p-10">
                  <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#21262D] bg-[#161B22]">
                    <div className="h-64 sm:h-80">
                      <PosterScreen project={activeProject} compact={false} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#21262D] px-6 py-4">
                      <p className="font-mono text-xs text-[#8B949E]">
                        {activeProject.domain}
                      </p>
                      <a
                        href={activeProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#26A641] px-4 py-2 text-xs font-semibold text-[#0D1117] whitespace-nowrap transition-colors hover:bg-[#39D353]"
                      >
                        Launch Live App
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {!modalLoaded && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0D1117]">
                      <p className="font-display text-xl font-bold text-[#E6EDF3]">
                        {activeProject.title}
                      </p>
                      <p className="font-mono text-xs text-[#8B949E]">
                        Connecting to {activeProject.domain}…
                      </p>
                    </div>
                  )}
                  <iframe
                    key={activeProject.liveUrl}
                    src={activeProject.liveUrl}
                    title={`${activeProject.title} interactive live app`}
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                    referrerPolicy="no-referrer"
                    onLoad={() => setModalLoaded(true)}
                    className="h-full w-full border-0 bg-[#0D1117]"
                  />
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
