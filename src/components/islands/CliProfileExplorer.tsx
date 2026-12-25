import { ArrowUpRight, Check, Copy, Terminal } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { WalkthroughStep } from '@/lib/content/types';

interface Props {
  steps: WalkthroughStep[];
  repoUrl: string | null;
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

export default function CliProfileExplorer({ steps, repoUrl }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const activeStep = steps[activeIndex] ?? steps[0];

  const selectStep = useCallback(
    (nextIndex: number) => {
      if (steps.length === 0) return;
      setActiveIndex((nextIndex + steps.length) % steps.length);
      setCopied(false);
    },
    [steps.length],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditableOrDialogOpen(event.target)) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        selectStep(activeIndex + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        selectStep(activeIndex - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, selectStep]);

  const handleCopy = async () => {
    const command = activeStep?.snippet?.command;
    if (!command) return;
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  if (!activeStep) return null;

  return (
    <section
      className="space-y-6"
      aria-label="ignition-kit CLI profile explorer"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-paper-900/20 pb-4">
        <div className="space-y-1">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-amber-700">
            Interactive Profile Explorer
          </p>
          <p className="text-sm text-paper-700">
            Select any of the {steps.length} profiles from{' '}
            <code className="font-mono text-xs font-semibold text-cyan-700">
              profiles.json
            </code>{' '}
            to preview copied files and bootstrap command.
          </p>
        </div>

        {repoUrl && (
          <a
            href={repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-paper-950/30 bg-paper-100/90 px-3.5 py-2 font-mono text-xs font-medium text-paper-950 transition-colors hover:border-paper-950"
          >
            <span>View on GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      <div
        role="tablist"
        aria-label="ignition-kit profiles"
        className="flex flex-wrap gap-2"
      >
        {steps.map((step, idx) => {
          const selected = idx === activeIndex;
          return (
            <button
              key={step.label}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => selectStep(idx)}
              className={`rounded-lg border px-3.5 py-2 font-mono text-xs font-medium transition-colors cursor-pointer ${
                selected
                  ? 'border-canvas-950 bg-canvas-950 text-amber-400'
                  : 'border-paper-900/25 bg-paper-100/90 text-paper-950 hover:border-paper-950'
              }`}
            >
              {step.label}
            </button>
          );
        })}
      </div>

      <div className="drafting-card overflow-hidden rounded-xl shadow-[0_20px_50px_-20px_rgba(17,19,26,0.28)]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 bg-paper-100/90 p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-2 font-mono text-xs">
              <span className="font-semibold text-amber-700">
                {activeStep.label}
              </span>
              <span className="text-paper-700">
                Profile {activeIndex + 1} of {steps.length}
              </span>
            </div>

            <h2 className="font-display text-2xl font-semibold tracking-tight text-paper-950">
              {activeStep.title}
            </h2>

            <p className="text-sm leading-relaxed text-paper-700">
              {activeStep.caption}
            </p>

            <ul className="space-y-2.5 pt-1 text-sm leading-relaxed text-paper-950">
              {activeStep.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-700"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex min-w-0 flex-col justify-between gap-4 border-t border-paper-900/15 bg-canvas-950 p-5 text-canvas-50 sm:p-6 lg:col-span-7 lg:border-l lg:border-t-0">
            {activeStep.snippet && (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-cyan-400">
                      <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                      {activeStep.snippet.label}
                    </span>

                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 rounded-md border border-canvas-700 bg-canvas-900 px-2.5 py-1 font-mono text-[11px] text-canvas-50 transition-colors hover:border-amber-400 cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check
                            className="h-3.5 w-3.5 text-emerald-400"
                            aria-hidden="true"
                          />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <pre
                    tabIndex={0}
                    className="overflow-x-auto rounded-lg border border-canvas-800 bg-canvas-900/80 p-3.5 font-mono text-xs leading-6 text-amber-400"
                  >
                    <code>{activeStep.snippet.command}</code>
                  </pre>
                </div>

                <div className="space-y-2">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-canvas-400">
                    Files Copied into Target Repo
                  </p>
                  <div
                    tabIndex={0}
                    className="overflow-x-auto rounded-lg border border-canvas-800 bg-canvas-900/50 p-4 font-mono text-xs leading-6 text-canvas-300"
                  >
                    {activeStep.snippet.previewLines.map((line, idx, arr) => (
                      <p key={line} className="whitespace-pre">
                        <span className="text-canvas-400">
                          {line.startsWith('  ')
                            ? '   '
                            : idx === arr.length - 1
                              ? '└─ '
                              : '├─ '}
                        </span>
                        <span className="text-cyan-400/90">{line.trim()}</span>
                      </p>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {activeStep.label}: {activeStep.title}.
        {copied ? ' Command copied to clipboard.' : ''}
      </p>
    </section>
  );
}
