import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  Compass,
  FolderGit2,
  Layers,
  Search,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface SearchProject {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  language: string | null;
  detailTier: 'walkthrough' | 'compact';
}

interface SearchStackGroup {
  label: string;
  tools: string[];
}

interface Props {
  projects: SearchProject[];
  stackGroups: SearchStackGroup[];
}

interface SearchItem {
  id: string;
  group: 'Sections' | 'Projects' | 'Skills';
  title: string;
  subtitle: string;
  href: string;
  keywords: string;
}

const SECTION_ITEMS: SearchItem[] = [
  {
    id: 'sec-about',
    group: 'Sections',
    title: 'About & Education',
    subtitle: 'Background, CTU-Naga BSIT, and capstone role',
    href: '/#about',
    keywords: 'about education ctu naga bsit resume bio languages strengths',
  },
  {
    id: 'sec-work',
    group: 'Sections',
    title: 'Projects',
    subtitle: 'Selected projects, video demo & walkthroughs',
    href: '/#work',
    keywords: 'work featured case studies projects home',
  },
  {
    id: 'sec-projects',
    group: 'Sections',
    title: 'All Projects',
    subtitle: 'Full categorized project archive',
    href: '/projects',
    keywords: 'projects archive list all',
  },
  {
    id: 'sec-skills',
    group: 'Sections',
    title: 'Skills',
    subtitle: 'Languages, cloud, tooling, and productivity',
    href: '/#skills',
    keywords: 'skills stack tech tools languages office workspace',
  },
  {
    id: 'sec-contact',
    group: 'Sections',
    title: 'Contact',
    subtitle: 'GitHub and active contact links',
    href: '/#contact',
    keywords: 'contact github email linkedin resume',
  },
];

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export default function QuickSearch({ projects, stackGroups }: Props) {
  const prefersReducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const items = useMemo<SearchItem[]>(() => {
    const projectItems: SearchItem[] = projects.map((project) => ({
      id: `proj-${project.slug}`,
      group: 'Projects',
      title: project.title,
      subtitle: project.summary,
      href: `/projects/${project.slug}`,
      keywords: [
        project.slug,
        project.language ?? '',
        project.detailTier,
        ...project.tags,
      ].join(' '),
    }));

    const skillItems: SearchItem[] = stackGroups.map((group) => ({
      id: `skill-${group.label}`,
      group: 'Skills',
      title: group.label,
      subtitle: group.tools.join(', '),
      href: '/#skills',
      keywords: group.tools.join(' '),
    }));

    return [...projectItems, ...skillItems, ...SECTION_ITEMS];
  }, [projects, stackGroups]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return items;
    return items.filter((item) =>
      `${item.title} ${item.subtitle} ${item.group} ${item.keywords}`
        .toLowerCase()
        .includes(normalized),
    );
  }, [items, query]);

  const closeDialog = () => {
    setOpen(false);
    setQuery('');
    setActiveIndex(0);
    window.setTimeout(() => {
      lastTriggerRef.current?.focus();
    }, 0);
  };

  const openDialog = (trigger?: HTMLElement | null) => {
    lastTriggerRef.current =
      trigger ??
      (document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null);
    setOpen(true);
    setQuery('');
    setActiveIndex(0);
  };

  useEffect(() => {
    const onDocumentClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const trigger = event.target.closest<HTMLElement>('[data-open-search]');
      if (trigger) {
        event.preventDefault();
        openDialog(trigger);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (open) {
        if (event.key === 'Escape') {
          event.preventDefault();
          closeDialog();
        }
        return;
      }

      const isShortcut =
        (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) ||
        (event.key === '/' &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.altKey);
      if (isShortcut && !isEditableTarget(event.target)) {
        event.preventDefault();
        openDialog(null);
      }
    };

    document.addEventListener('click', onDocumentClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocumentClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  const clampedIndex =
    filtered.length === 0 ? -1 : Math.min(activeIndex, filtered.length - 1);

  const navigateTo = (href: string) => {
    setOpen(false);
    setQuery('');
    window.location.assign(href);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filtered.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex(
          (prev) => (prev - 1 + filtered.length) % filtered.length,
        );
      }
    } else if (event.key === 'Enter' && clampedIndex >= 0) {
      event.preventDefault();
      navigateTo(filtered[clampedIndex].href);
    }
  };

  const groupIcon = (group: SearchItem['group']) => {
    if (group === 'Projects')
      return <FolderGit2 className="h-4 w-4 shrink-0" aria-hidden="true" />;
    if (group === 'Skills')
      return <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />;
    return <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />;
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[var(--z-modal)] flex items-start justify-center px-4 pt-20 sm:pt-28"
          role="dialog"
          aria-modal="true"
          aria-label="Search portfolio"
        >
          <motion.div
            className="fixed inset-0 bg-bezel/70 backdrop-blur-sm"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
            onClick={closeDialog}
          />

          <motion.div
            className="relative z-[var(--z-base)] w-full max-w-xl overflow-hidden rounded-xl border border-line-strong bg-surface text-ink shadow-2xl"
            initial={
              prefersReducedMotion ? false : { opacity: 0, y: -8, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -6, scale: 0.98 }
            }
            transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
          >
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <Search
                className="h-4 w-4 shrink-0 text-accent-text"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Search projects, skills, or sections..."
                aria-label="Search projects, skills, or sections"
                className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus-visible:outline-none"
              />
              <button
                type="button"
                onClick={closeDialog}
                aria-label="Close search"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-line bg-surface-alt text-ink-muted transition-colors hover:border-accent-text hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2" role="listbox">
              {filtered.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-ink-muted">
                  No matches found for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const isActive = idx === clampedIndex;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={(event) => {
                        event.preventDefault();
                        navigateTo(item.href);
                      }}
                      className={`flex items-start justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'bg-surface-hover text-ink ring-1 ring-accent-text/40'
                          : 'text-ink-muted hover:bg-surface-alt'
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className={`mt-0.5 ${
                            isActive ? 'text-accent-text' : 'text-accent-2'
                          }`}
                        >
                          {groupIcon(item.group)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-medium text-ink">
                              {item.title}
                            </span>
                            <span
                              className={`shrink-0 font-mono text-[10px] uppercase tracking-wider ${
                                isActive ? 'text-accent-text' : 'text-ink-muted'
                              }`}
                            >
                              {item.group}
                            </span>
                          </div>
                          <p className="truncate text-xs text-ink-muted">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight
                        className={`mt-1 h-4 w-4 shrink-0 ${
                          isActive ? 'text-accent-text' : 'text-ink-muted'
                        }`}
                        aria-hidden="true"
                      />
                    </a>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
