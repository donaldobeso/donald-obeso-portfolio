import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Lock, Terminal } from 'lucide-react';
import { useState } from 'react';
import type { ProjectStackGroup, WalkthroughStep } from '@/lib/content/types';

export interface ShowcaseProject {
  slug: string;
  title: string;
  summary: string;
  category: 'live' | 'private-system' | 'open-source';
  sourceVisibility: 'public' | 'showcase-only';
  language: string | null;
  tags: string[];
  stackGroups: ProjectStackGroup[];
  walkthroughSteps: WalkthroughStep[];
  liveUrl: string | null;
  repoUrl: string | null;
}

interface Props {
  projects: ShowcaseProject[];
}

function getPreviewThumbnails(steps: WalkthroughStep[]) {
  const chosen: Array<{
    stepIndex: number;
    label: string;
    image: WalkthroughStep['images'][number];
  }> = [];

  for (let i = 0; i < steps.length && chosen.length < 4; i += 1) {
    const step = steps[i];
    const image = step.images[0];
    if (!image) continue;
    const shortLabel = step.label.replace(/^\d+\s+/, '');
    chosen.push({ stepIndex: i, label: shortLabel, image });
  }

  return chosen;
}

function getProjectMeta(project: ShowcaseProject): string {
  const imageCount = project.walkthroughSteps.reduce(
    (sum, step) => sum + step.images.length,
    0,
  );
  if (imageCount > 0) {
    return `${project.walkthroughSteps.length} Roles · ${imageCount} Views`;
  }
  if (project.walkthroughSteps.length > 0) {
    return `${project.walkthroughSteps.length} CLI Profiles`;
  }
  return project.language ?? 'Project';
}

export default function FeaturedShowcasePanel({ projects }: Props) {
  const prefersReducedMotion = useReducedMotion();
  const initialProjectIndex = Math.max(
    0,
    projects.findIndex((project) =>
      project.walkthroughSteps.some((step) => step.images.length > 0),
    ),
  );

  const [activeProjectIndex, setActiveProjectIndex] =
    useState(initialProjectIndex);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const activeProject = projects[activeProjectIndex] ?? projects[0];
  if (!activeProject) return null;

  const hasImages = activeProject.walkthroughSteps.some(
    (step) => step.images.length > 0,
  );
  const imageThumbs = hasImages
    ? getPreviewThumbnails(activeProject.walkthroughSteps)
    : [];
  const activeStep =
    activeProject.walkthroughSteps[activeStepIndex] ??
    activeProject.walkthroughSteps[0];
  const activeImage = activeStep?.images[0] ?? imageThumbs[0]?.image ?? null;
  const activeSnippet = activeStep?.snippet ?? null;
  const isShowcaseOnly = activeProject.sourceVisibility === 'showcase-only';
  const totalViews = activeProject.walkthroughSteps.reduce(
    (sum, step) => sum + step.images.length,
    0,
  );

  const selectProject = (idx: number) => {
    setActiveProjectIndex(idx);
    setActiveStepIndex(0);
  };

  return (
    <div className="atelier-panel overflow-hidden rounded-2xl">
      <div className="flex flex-col gap-3 border-b border-line bg-surface-alt/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-accent-text">
            01 / Featured Work
          </span>
          <span aria-hidden="true" className="hidden text-ink-muted sm:inline">
            ·
          </span>
          <span className="font-mono text-xs text-ink-muted">
            Switch project or preview inline
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Featured projects"
          className="flex flex-wrap gap-2"
        >
          {projects.map((project, idx) => {
            const selected = idx === activeProjectIndex;
            return (
              <button
                key={project.slug}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => selectProject(idx)}
                className={`inline-flex min-w-0 items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors cursor-pointer ${
                  selected
                    ? 'border-accent bg-accent text-accent-fg'
                    : 'border-line bg-surface text-ink hover:border-accent-text/50'
                }`}
              >
                <span className={selected ? undefined : 'text-ink-muted'}>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="max-w-[230px] truncate sm:max-w-[260px]">
                  {project.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col justify-center border-b border-line p-4 sm:p-6 lg:col-span-7 lg:border-b-0 lg:border-r">
          {hasImages && activeImage ? (
            <div className="space-y-3">
              <div className="media-bezel overflow-hidden rounded-xl">
                <div className="flex items-center justify-between gap-2 border-b border-bezel-line px-3.5 py-2 font-mono text-[11px] text-bezel-muted">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full bg-accent"
                    />
                    <span className="truncate text-bezel-ink">
                      {activeProject.liveUrl
                        ? activeProject.liveUrl.replace(/^https:\/\//, '')
                        : activeProject.slug}
                    </span>
                  </div>
                  <span className="shrink-0 truncate text-bezel-muted">
                    {activeStep?.label ?? `${totalViews} Views`}
                  </span>
                </div>

                <a
                  href={`/projects/${activeProject.slug}`}
                  className="block aspect-video overflow-hidden bg-bezel"
                >
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeImage.url}
                      src={activeImage.url}
                      alt={activeImage.alt}
                      width={activeImage.width}
                      height={activeImage.height}
                      loading="eager"
                      initial={prefersReducedMotion ? false : { opacity: 0.2 }}
                      animate={{ opacity: 1 }}
                      exit={
                        prefersReducedMotion ? { opacity: 0 } : { opacity: 0.2 }
                      }
                      transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
                      className="h-full w-full object-cover object-top"
                    />
                  </AnimatePresence>
                </a>
              </div>

              {imageThumbs.length > 0 && (
                <div
                  className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
                  aria-label="Preview project roles"
                >
                  {imageThumbs.map((thumb) => {
                    const selected = thumb.stepIndex === activeStepIndex;
                    return (
                      <button
                        key={thumb.image.url}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setActiveStepIndex(thumb.stepIndex)}
                        className={`group overflow-hidden rounded-lg border p-1 text-left transition-colors cursor-pointer ${
                          selected
                            ? 'border-accent bg-accent-soft'
                            : 'border-line bg-surface-alt hover:border-accent-text/50'
                        }`}
                      >
                        <div className="aspect-video overflow-hidden rounded bg-bezel">
                          <img
                            src={thumb.image.url}
                            alt={thumb.image.alt}
                            width={thumb.image.width}
                            height={thumb.image.height}
                            loading="eager"
                            className="h-full w-full object-cover object-top transition-transform duration-200 group-hover:scale-[1.03]"
                          />
                        </div>
                        <p
                          className={`mt-1 truncate px-0.5 font-mono text-[10px] font-medium ${
                            selected ? 'text-accent-text' : 'text-ink-muted'
                          }`}
                        >
                          {thumb.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="media-bezel space-y-4 rounded-xl p-4 text-bezel-ink sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-bezel-line pb-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-accent-2">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  profiles.json · {activeProject.walkthroughSteps.length}{' '}
                  Profiles
                </span>
                <span className="font-mono text-[11px] text-bezel-muted">
                  MIT · Zero Dependencies
                </span>
              </div>

              <div
                className="flex flex-wrap gap-1.5"
                aria-label="Preview CLI profiles"
              >
                {activeProject.walkthroughSteps.map((step, idx) => {
                  const selected = idx === activeStepIndex;
                  return (
                    <button
                      key={step.label}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setActiveStepIndex(idx)}
                      className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-accent bg-accent text-accent-fg'
                          : 'border-bezel-line bg-white/5 text-bezel-ink hover:border-accent-2/60'
                      }`}
                    >
                      {step.label}
                    </button>
                  );
                })}
              </div>

              {activeSnippet && (
                <div className="space-y-3">
                  <pre
                    tabIndex={0}
                    className="overflow-x-auto rounded-lg border border-bezel-line bg-black/35 p-3 font-mono text-xs leading-5 text-[#34d399]"
                  >
                    <code>{activeSnippet.command}</code>
                  </pre>

                  <div
                    tabIndex={0}
                    className="overflow-x-auto rounded-lg border border-bezel-line bg-black/25 p-3 font-mono text-xs leading-5 text-bezel-muted"
                  >
                    {activeSnippet.previewLines
                      .slice(0, 6)
                      .map((line, idx, arr) => (
                        <p key={line} className="whitespace-pre">
                          <span>
                            {line.startsWith('  ')
                              ? '   '
                              : idx === arr.length - 1
                                ? '└─ '
                                : '├─ '}
                          </span>
                          <span className="text-[#5eead4]">{line.trim()}</span>
                        </p>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-5 p-5 sm:p-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {isShowcaseOnly ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-warn/35 bg-warn-soft px-2 py-0.5 font-mono text-[11px] font-medium text-warn">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Public Showcase · Core Source Private
                </span>
              ) : (
                <span className="inline-flex items-center rounded-md border border-accent-text/30 bg-accent-soft px-2 py-0.5 font-mono text-[11px] font-medium text-accent-text">
                  MIT · Open Source
                </span>
              )}
              {activeProject.language && (
                <span className="inline-flex items-center rounded-md border border-line bg-surface-alt px-2 py-0.5 font-mono text-[11px] font-medium text-ink-muted">
                  {activeProject.language}
                </span>
              )}
              <span className="font-mono text-[11px] text-ink-muted">
                {getProjectMeta(activeProject)}
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-[1.75rem]">
                {activeProject.title}
              </h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                {activeProject.summary}
              </p>
            </div>

            {activeProject.stackGroups.length > 0 && (
              <ul className="space-y-2 border-l-2 border-accent-text/50 pl-3.5 text-sm text-ink-muted">
                {activeProject.stackGroups.slice(0, 3).map((group) => (
                  <li key={group.label} className="leading-snug">
                    <span className="font-semibold text-ink">
                      {group.label}:
                    </span>{' '}
                    {group.rationale}
                  </li>
                ))}
              </ul>
            )}

            {activeProject.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {activeProject.tags.slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-line bg-surface-alt px-2 py-0.5 font-mono text-[11px] text-ink-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 border-t border-line pt-4">
            <a
              href={`/projects/${activeProject.slug}`}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <span>
                {hasImages
                  ? `${activeProject.walkthroughSteps.length}-Role Walkthrough`
                  : `Explore ${activeProject.walkthroughSteps.length} Profiles`}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>

            {activeProject.liveUrl ? (
              <a
                href={activeProject.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent-text/60 hover:bg-surface-hover"
              >
                <span>Live Demo</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              activeProject.repoUrl && (
                <a
                  href={activeProject.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent-text/60 hover:bg-surface-hover"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )
            )}
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {activeProject.title}
        {activeStep ? ` — ${activeStep.label}` : ''}.
      </p>
    </div>
  );
}
