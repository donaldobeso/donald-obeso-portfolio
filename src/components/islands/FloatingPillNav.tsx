import { motion, useReducedMotion } from 'motion/react';
import { Moon, Search, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Props {
  name: string;
  avatarUrl: string | null;
  currentPath: string;
}

interface NavItem {
  id: string;
  href: string;
  label: string;
  desktopOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'about', href: '/#about', label: 'About' },
  { id: 'work', href: '/#work', label: 'Work' },
  { id: 'skills', href: '/#skills', label: 'Stack' },
  { id: 'projects', href: '/projects', label: 'Projects' },
  { id: 'contact', href: '/#contact', label: 'Contact', desktopOnly: true },
];

const OBSERVED_SECTION_IDS = ['about', 'work', 'skills', 'contact'] as const;

export default function FloatingPillNav({
  name,
  avatarUrl,
  currentPath,
}: Props) {
  const prefersReducedMotion = useReducedMotion();
  const [pathname, setPathname] = useState(currentPath);
  const [activeId, setActiveId] = useState<string>(() =>
    currentPath.startsWith('/projects') ? 'projects' : '',
  );

  useEffect(() => {
    let observer: IntersectionObserver | null = null;

    const bindScrollSpy = () => {
      observer?.disconnect();
      const nextPath = window.location.pathname;
      setPathname(nextPath);

      if (nextPath.startsWith('/projects')) {
        setActiveId('projects');
        return;
      }

      if (nextPath !== '/') {
        setActiveId('');
        return;
      }

      const sections = OBSERVED_SECTION_IDS.map((id) =>
        document.getElementById(id),
      ).filter((el): el is HTMLElement => el !== null);

      if (sections.length === 0) {
        setActiveId('');
        return;
      }

      const visibility = new Map<string, number>();

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            visibility.set(entry.target.id, entry.intersectionRatio);
          }

          if (window.scrollY < 160) {
            setActiveId('');
            return;
          }

          let bestId = '';
          let bestRatio = 0;
          for (const id of OBSERVED_SECTION_IDS) {
            const ratio = visibility.get(id) ?? 0;
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestId = id;
            }
          }

          if (bestId) {
            setActiveId(bestId);
          }
        },
        {
          rootMargin: '-22% 0px -45% 0px',
          threshold: [0, 0.15, 0.35, 0.6, 1],
        },
      );

      for (const section of sections) {
        observer.observe(section);
      }
    };

    const onScroll = () => {
      if (window.location.pathname === '/' && window.scrollY < 160) {
        setActiveId('');
      }
    };

    bindScrollSpy();
    document.addEventListener('astro:page-load', bindScrollSpy);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer?.disconnect();
      document.removeEventListener('astro:page-load', bindScrollSpy);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const firstName = name.trim().split(/\s+/)[0] || name;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-[var(--z-sticky)] px-2.5 sm:top-4 sm:px-4">
      <div
        data-floating-nav
        className="floating-pill-nav pointer-events-auto mx-auto flex w-fit max-w-full items-center gap-1 rounded-full px-1.5 py-1.5 sm:gap-1.5 sm:px-2.5"
      >
        <a
          href="/"
          className="inline-flex shrink-0 items-center gap-2 rounded-full pr-1 text-ink transition-colors hover:text-accent-text sm:pr-2"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={name}
              width="28"
              height="28"
              className="h-7 w-7 rounded-full border border-line-strong object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-accent-text/35 bg-accent-soft font-mono text-[10px] font-bold text-accent-text"
            >
              DO
            </span>
          )}
          <span className="sr-only font-display text-sm font-semibold tracking-tight md:not-sr-only">
            {firstName}
          </span>
        </a>

        <nav
          aria-label="Primary"
          className="flex items-center gap-0.5 sm:gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeId === item.id ||
              (item.id === 'projects' && pathname.startsWith('/projects'));

            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={
                  isActive
                    ? item.id === 'projects'
                      ? 'page'
                      : 'location'
                    : undefined
                }
                onClick={() => setActiveId(item.id)}
                className={`relative rounded-full px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap sm:px-3 ${
                  item.desktopOnly ? 'hidden sm:inline-flex' : 'inline-flex'
                } ${
                  isActive
                    ? 'text-accent-text'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={
                      prefersReducedMotion ? undefined : 'nav-tubelight'
                    }
                    aria-hidden="true"
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 34,
                    }}
                    className="pointer-events-none absolute inset-0 rounded-full bg-accent-soft"
                  >
                    <span className="absolute -top-[1px] left-1/2 h-[2px] w-6 -translate-x-1/2 rounded-full bg-accent shadow-[0_0_10px_var(--theme-accent)]" />
                  </motion.span>
                )}
                <span className="relative z-[1]">{item.label}</span>
              </a>
            );
          })}
        </nav>

        <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-line" />

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            data-theme-toggle
            aria-label="Switch to light mode"
            aria-pressed="false"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-surface-alt text-ink transition-colors hover:border-accent-text/60 hover:text-accent-text active:scale-95 cursor-pointer"
          >
            <Sun
              className="theme-only-dark h-3.5 w-3.5 text-accent-text"
              aria-hidden="true"
            />
            <Moon
              className="theme-only-light h-3.5 w-3.5 text-accent-text"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            data-open-search
            aria-label="Search projects and skills"
            className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full border border-line bg-surface-alt px-2.5 text-xs font-medium text-ink transition-colors hover:border-accent-text/60 hover:text-accent-text active:scale-95 cursor-pointer md:px-3"
          >
            <Search
              className="h-3.5 w-3.5 text-accent-text"
              aria-hidden="true"
            />
            <span className="hidden md:inline">Search</span>
          </button>
        </div>
      </div>
    </header>
  );
}
