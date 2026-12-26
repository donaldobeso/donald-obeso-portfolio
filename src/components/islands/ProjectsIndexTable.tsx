import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Play } from 'lucide-react';
import { useState } from 'react';

export interface TableProject {
  slug: string;
  title: string;
  tagline: string;
  category: 'live' | 'private-system' | 'open-source';
  sourceVisibility: 'public' | 'showcase-only';
  featured: boolean;
  tags: string[];
  updatedAt: string | null;
  hasDemoVideo: boolean;
  previewImage: {
    url: string;
    alt: string;
    width: number;
    height: number;
  } | null;
}

interface Props {
  projects: TableProject[];
}

function getRowBadge(project: TableProject) {
  if (project.hasDemoVideo || project.category === 'private-system') {
    return { label: 'LIVE', isLive: true };
  }
  if (project.slug === 'ignition-kit') {
    return { label: 'CLI · OSS', isLive: false };
  }
  return { label: 'Academic', isLive: false };
}

export default function ProjectsIndexTable({ projects }: Props) {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const activePreviewProject =
    projects.find(
      (project) => project.slug === hoveredSlug && project.previewImage,
    ) ?? null;

  return (
    <div className="relative">
      <div className="overflow-hidden border-y border-line">
        <div
          aria-hidden="true"
          className="hidden grid-cols-12 gap-4 border-b border-line bg-surface-alt/55 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted md:grid"
        >
          <span className="col-span-1">ID</span>
          <span className="col-span-6">Project</span>
          <span className="col-span-3">Stack</span>
          <span className="col-span-2 text-right">Year</span>
        </div>

        <div className="divide-y divide-line">
          {projects.map((project, idx) => {
            const badge = getRowBadge(project);
            const isHighlight = Boolean(project.previewImage);
            const year = project.updatedAt
              ? project.updatedAt.slice(0, 4)
              : '—';

            return (
              <a
                key={project.slug}
                href={`/projects/${project.slug}`}
                data-project-row={project.slug}
                onMouseEnter={() => {
                  if (project.previewImage) setHoveredSlug(project.slug);
                }}
                onMouseLeave={() => setHoveredSlug(null)}
                onFocus={() => {
                  if (project.previewImage) setHoveredSlug(project.slug);
                }}
                onBlur={() => setHoveredSlug(null)}
                className={`group grid grid-cols-1 items-center gap-3 px-4 py-5 transition-colors md:grid-cols-12 md:gap-4 ${
                  isHighlight
                    ? 'border-l-2 border-accent bg-accent-soft/45 hover:bg-accent-soft/75'
                    : 'hover:bg-surface/65'
                }`}
              >
                <span className="font-mono text-xs font-semibold text-accent-text md:col-span-1">
                  {String(idx + 1).padStart(2, '0')}
                </span>

                <div className="flex min-w-0 flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4 md:col-span-6">
                  {project.previewImage && (
                    <div className="media-bezel relative aspect-video w-full max-w-[240px] shrink-0 overflow-hidden rounded-lg sm:aspect-auto sm:h-16 sm:w-28">
                      <img
                        src={project.previewImage.url}
                        alt={project.previewImage.alt}
                        width={project.previewImage.width}
                        height={project.previewImage.height}
                        loading="eager"
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                      />
                      {project.hasDemoVideo && (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-1 right-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-black/75 text-white"
                        >
                          <Play className="h-2.5 w-2.5 fill-current" />
                        </span>
                      )}
                    </div>
                  )}

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-semibold tracking-tight text-ink transition-colors group-hover:text-accent-text sm:text-xl">
                        {project.title}
                      </h3>
                      {badge.isLive ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-text/40 bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-accent-text">
                          <span
                            aria-hidden="true"
                            className="status-pulse relative h-1.5 w-1.5 rounded-full bg-accent"
                          />
                          {badge.label}
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-line bg-surface-alt px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider text-ink-muted">
                          {badge.label}
                        </span>
                      )}
                    </div>

                    <p className="text-sm leading-snug text-ink-muted">
                      {project.tagline}
                    </p>
                  </div>
                </div>

                <p className="font-mono text-xs text-ink-muted md:col-span-3">
                  {project.tags.slice(0, 3).join(' · ')}
                </p>

                <div className="flex items-center justify-between gap-2 font-mono text-xs md:col-span-2 md:justify-end">
                  <span className="text-ink-muted">{year}</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-accent-text transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </a>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {activePreviewProject?.previewImage && (
          <motion.div
            key={activePreviewProject.slug}
            aria-hidden="true"
            initial={
              prefersReducedMotion ? false : { opacity: 0, y: 6, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 4, scale: 0.98 }
            }
            transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
            className="pointer-events-none absolute -top-4 right-4 z-20 hidden w-72 overflow-hidden rounded-xl border border-accent-text/45 bg-bezel shadow-2xl lg:block"
          >
            <img
              src={activePreviewProject.previewImage.url}
              alt=""
              width={activePreviewProject.previewImage.width}
              height={activePreviewProject.previewImage.height}
              className="aspect-video w-full object-cover object-top"
            />
            <div className="flex items-center justify-between gap-2 border-t border-bezel-line px-3 py-2 font-mono text-[10px] text-bezel-ink">
              <span className="truncate">
                Guest video &amp; 5-role walkthrough
              </span>
              <span className="shrink-0 text-[#34d399]">→</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
