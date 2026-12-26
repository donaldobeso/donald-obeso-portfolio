import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { WalkthroughStep } from '@/lib/content/types';

interface Props {
  steps: WalkthroughStep[];
  projectTitle: string;
  liveUrl: string | null;
  repoUrl: string | null;
  sourceVisibility: 'public' | 'showcase-only';
}

function isEditableOrDialogOpen(target: EventTarget | null): boolean {
  if (document.querySelector('[role="dialog"]')) return true;
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export default function ScreenshotWalkthrough({
  steps,
  projectTitle,
  liveUrl,
  repoUrl,
  sourceVisibility,
}: Props) {
  const prefersReducedMotion = useReducedMotion();
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const flatImages = useMemo(
    () =>
      steps.flatMap((step, stepIndex) =>
        step.images.map((image, imageIndex) => ({
          ...image,
          stepIndex,
          imageIndex,
          stepLabel: step.label,
        })),
      ),
    [steps],
  );

  const activeStep = steps[activeStepIndex] ?? steps[0];
  const activeImage =
    activeStep?.images[activeImageIndex] ?? activeStep?.images[0] ?? null;

  const goToStep = useCallback(
    (nextIndex: number) => {
      if (steps.length === 0) return;
      const wrapped = (nextIndex + steps.length) % steps.length;
      setActiveStepIndex(wrapped);
      setActiveImageIndex(0);
    },
    [steps.length],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditableOrDialogOpen(event.target)) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goToStep(activeStepIndex + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goToStep(activeStepIndex - 1);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        window.location.assign('/projects');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStepIndex, goToStep]);

  if (!activeStep) return null;

  return (
    <section className="space-y-6" aria-label={`${projectTitle} walkthrough`}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {sourceVisibility === 'showcase-only' && (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-warn/35 bg-warn-soft px-2.5 py-1 font-mono text-[11px] font-medium text-warn">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Public Showcase · Core Source Private
            </span>
          )}
          <span className="font-mono text-xs text-ink-muted">
            Use Arrow keys to switch roles · Esc for all projects
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 font-mono text-xs font-semibold text-accent-fg transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <span>Live Demo</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
          {repoUrl && (
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3.5 py-2 font-mono text-xs font-medium text-ink transition-colors hover:border-accent-text/60 hover:bg-surface-hover"
            >
              <span>Architecture Docs</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Role walkthrough"
        className="flex flex-wrap gap-2"
      >
        {steps.map((step, idx) => {
          const selected = idx === activeStepIndex;
          return (
            <button
              key={step.label}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => goToStep(idx)}
              className={`rounded-lg border px-3.5 py-2 font-mono text-xs font-medium transition-colors cursor-pointer ${
                selected
                  ? 'border-accent bg-accent text-accent-fg'
                  : 'border-line bg-surface-alt text-ink hover:border-accent-text/50'
              }`}
            >
              {step.label}
            </button>
          );
        })}
      </div>

      <div className="atelier-panel overflow-hidden rounded-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col justify-between bg-bezel p-4 sm:p-6 lg:col-span-8">
            <div className="flex min-h-[260px] items-center justify-center rounded-lg border border-bezel-line bg-black/25 p-3 sm:min-h-[420px]">
              <AnimatePresence mode="wait">
                {activeImage && (
                  <motion.img
                    key={activeImage.url}
                    src={activeImage.url}
                    alt={activeImage.alt}
                    width={activeImage.width}
                    height={activeImage.height}
                    initial={prefersReducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={
                      prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }
                    }
                    transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
                    className="mx-auto max-h-[560px] w-auto max-w-full rounded-md object-contain"
                  />
                )}
              </AnimatePresence>
            </div>

            {activeImage && (
              <p className="mt-3 font-mono text-[11px] text-bezel-muted">
                {activeImage.alt}
              </p>
            )}
          </div>

          <div className="flex min-w-0 flex-col justify-between gap-6 border-t border-line bg-surface p-6 lg:col-span-4 lg:border-l lg:border-t-0">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 font-mono text-xs">
                <span className="font-semibold text-accent-text">
                  {activeStep.label}
                </span>
                <span className="text-ink-muted">
                  Step {activeStepIndex + 1} of {steps.length}
                </span>
              </div>

              <h2 className="font-display text-2xl font-semibold leading-tight tracking-tight text-ink">
                {activeStep.title}
              </h2>

              <p className="text-sm leading-relaxed text-ink-muted">
                {activeStep.caption}
              </p>

              <ul className="space-y-2.5 pt-1 text-sm leading-relaxed text-ink">
                {activeStep.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-2"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => goToStep(activeStepIndex - 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-alt px-3 py-2 font-mono text-xs font-medium text-ink transition-colors hover:border-accent-text/60 hover:bg-surface-hover cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => goToStep(activeStepIndex + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-alt px-3 py-2 font-mono text-xs font-medium text-ink transition-colors hover:border-accent-text/60 hover:bg-surface-hover cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
          All {flatImages.length} Captured Views
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {flatImages.map((img) => {
            const isSelected =
              img.stepIndex === activeStepIndex &&
              img.imageIndex === activeImageIndex;
            return (
              <button
                key={img.url}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  setActiveStepIndex(img.stepIndex);
                  setActiveImageIndex(img.imageIndex);
                }}
                className={`group overflow-hidden rounded-lg border p-1.5 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-accent bg-accent-soft ring-1 ring-accent-text/40'
                    : 'border-line bg-surface hover:border-accent-text/50'
                }`}
              >
                <div className="flex h-16 items-center justify-center overflow-hidden rounded bg-bezel">
                  <img
                    src={img.url}
                    alt={img.alt}
                    width={img.width}
                    height={img.height}
                    loading="eager"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <p
                  className={`mt-1.5 truncate font-mono text-[10px] font-medium ${
                    isSelected ? 'text-accent-text' : 'text-ink-muted'
                  }`}
                >
                  {img.stepLabel}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {activeStep.label}: {activeStep.title}.
      </p>
    </section>
  );
}
