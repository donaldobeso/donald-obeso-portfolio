import { motion, useReducedMotion } from 'motion/react';
import { Moon, Search, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface Props {
  name: string;
  avatarUrl: string | null;
  currentPath: string;
}

interface NavItem {
  id: string;
  href: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'about', href: '/#about', label: 'About' },
  { id: 'work', href: '/#work', label: 'Projects' },
  { id: 'skills', href: '/#skills', label: 'Skills' },
  { id: 'contact', href: '/#contact', label: 'Contact' },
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
    currentPath.startsWith('/projects') ? 'work' : '',
  );
  const clickLockRef = useRef<{ id: string; until: number } | null>(null);

  useEffect(() => {
    let rafId: number | null = null;

    const updateActiveSection = () => {
      const nextPath = window.location.pathname;
      setPathname(nextPath);

      if (nextPath.startsWith('/projects')) {
        setActiveId('work');
        return;
      }

      if (nextPath !== '/') {
        setActiveId('');
        return;
      }

      if (clickLockRef.current && Date.now() < clickLockRef.current.until) {
        setActiveId(clickLockRef.current.id);
        return;
      }
      clickLockRef.current = null;

      if (window.scrollY < 160 && window.location.hash !== '#contact') {
        setActiveId('');
        return;
      }

      const nearBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 24;
      if (nearBottom && document.getElementById('contact')) {
        setActiveId('contact');
        return;
      }

      const threshold = Math.min(200, window.innerHeight * 0.28);
      let currentId = '';
      for (const id of OBSERVED_SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          currentId = id;
        }
      }
      setActiveId(currentId);
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateActiveSection();
      });
    };

    const clearClickLock = () => {
      clickLockRef.current = null;
    };

    updateActiveSection();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('hashchange', scheduleUpdate);
    window.addEventListener('wheel', clearClickLock, { passive: true });
    window.addEventListener('touchmove', clearClickLock, { passive: true });
    document.addEventListener('astro:page-load', scheduleUpdate);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('hashchange', scheduleUpdate);
      window.removeEventListener('wheel', clearClickLock);
      window.removeEventListener('touchmove', clearClickLock);
      document.removeEventListener('astro:page-load', scheduleUpdate);
    };
  }, []);

  const firstName = name.trim().split(/\s+/)[0] || name;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-[var(--z-sticky)] px-2 sm:top-4 sm:px-4">
      <div
        data-floating-nav
        className="floating-pill-nav pointer-events-auto mx-auto flex w-fit max-w-full items-center gap-0.5 rounded-full px-1.5 py-1 sm:gap-1.5 sm:px-2.5 sm:py-1.5"
      >
        <a
          href="/"
          className="inline-flex shrink-0 items-center gap-2 rounded-full pr-0.5 text-ink transition-colors hover:text-accent-text sm:pr-2"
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

        <nav aria-label="Primary" className="flex items-center gap-0 sm:gap-1">
          {NAV_ITEMS.map((item) => {
            const isProjectsRoute =
              item.id === 'work' && pathname.startsWith('/projects');
            const isActive = activeId === item.id || isProjectsRoute;

            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={
                  isActive ? (isProjectsRoute ? 'page' : 'location') : undefined
                }
                onClick={() => {
                  clickLockRef.current = {
                    id: item.id,
                    until: Date.now() + 800,
                  };
                  setActiveId(item.id);
                }}
                className={`relative inline-flex rounded-full px-1.5 py-2 text-[11px] font-medium whitespace-nowrap transition-colors sm:px-3 sm:py-1.5 sm:text-xs ${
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

        <span aria-hidden="true" className="mx-0.5 h-3.5 w-px bg-line sm:h-4" />

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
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
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center gap-1.5 rounded-full border border-line bg-surface-alt text-xs font-medium text-ink transition-colors hover:border-accent-text/60 hover:text-accent-text active:scale-95 cursor-pointer md:w-auto md:px-3"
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
