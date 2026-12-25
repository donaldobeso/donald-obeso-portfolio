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
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-canvas-800 pb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {sourceVisibility === 'showcase-only' && (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/35 bg-amber-400/10 px-2.5 py-1 font-mono text-[11px] font-medium text-amber-400">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Public Showcase · Core Source Private
            </span>
          )}
          <span className="font-mono text-xs text-canvas-400">
            Use Arrow keys to switch roles · Esc for all projects
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 font-mono text-xs font-semibold text-canvas-950 transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-canvas-700 bg-canvas-900 px-3.5 py-2 font-mono text-xs font-medium text-canvas-50 transition-colors hover:border-cyan-400 hover:text-cyan-400"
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
                  ? 'border-amber-400 bg-amber-400/15 text-amber-400'
                  : 'border-canvas-700 bg-canvas-900/90 text-canvas-300 hover:border-canvas-400 hover:text-canvas-50'
              }`}
            >
              {step.label}
            </button>
          );
        })}
      </div>

      <div className="blueprint-frame overflow-hidden rounded-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col justify-between bg-canvas-950 p-4 sm:p-6 lg:col-span-8">
            <div className="flex min-h-[260px] items-center justify-center rounded-lg border border-canvas-800 bg-canvas-900/60 p-3 sm:min-h-[420px]">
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
              <p className="mt-3 font-mono text-[11px] text-canvas-300">
                {activeImage.alt}
              </p>
            )}
          </div>

          <div className="flex min-w-0 flex-col justify-between gap-6 border-t border-canvas-800 p-6 lg:col-span-4 lg:border-l lg:border-t-0">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 font-mono text-xs">
                <span className="text-amber-400">{activeStep.label}</span>
                <span className="text-canvas-400">
                  Step {activeStepIndex + 1} of {steps.length}
                </span>
              </div>

              <h2 className="font-display text-2xl font-semibold leading-tight tracking-tight text-canvas-50">
                {activeStep.title}
              </h2>

              <p className="text-sm leading-relaxed text-canvas-300">
                {activeStep.caption}
              </p>

              <ul className="space-y-2.5 pt-1 text-sm leading-relaxed text-canvas-300">
                {activeStep.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-canvas-800 pt-4">
              <button
                type="button"
                onClick={() => goToStep(activeStepIndex - 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-canvas-700 bg-canvas-950 px-3 py-2 font-mono text-xs font-medium text-canvas-50 transition-colors hover:border-amber-400 hover:text-amber-400 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => goToStep(activeStepIndex + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-canvas-700 bg-canvas-950 px-3 py-2 font-mono text-xs font-medium text-canvas-50 transition-colors hover:border-amber-400 hover:text-amber-400 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-canvas-400">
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
                    ? 'border-amber-400 bg-canvas-800 ring-1 ring-amber-400/40'
                    : 'border-canvas-800 bg-canvas-900/90 hover:border-canvas-400'
                }`}
              >
                <div className="flex h-16 items-center justify-center overflow-hidden rounded bg-canvas-950">
                  <img
                    src={img.url}
                    alt={img.alt}
                    width={img.width}
                    height={img.height}
                    loading="eager"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <p className="mt-1.5 truncate font-mono text-[10px] text-canvas-300">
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
