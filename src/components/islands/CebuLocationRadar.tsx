import { useEffect, useState } from 'react';

interface Props {
  projectCount: number;
}

const TIME_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Manila',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

export default function CebuLocationRadar({ projectCount }: Props) {
  const [timeLabel, setTimeLabel] = useState('UTC+8');

  useEffect(() => {
    const updateClock = () => {
      setTimeLabel(TIME_FORMATTER.format(new Date()));
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="beam-wrap shadow-2xl">
      <div className="space-y-3.5 rounded-[16.5px] bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-accent-text">
              Live Location Radar
            </p>
            <p className="font-display text-base font-semibold tracking-tight text-ink sm:text-lg">
              Cebu City, Philippines
            </p>
          </div>

          <div
            aria-label="Current local time in Cebu"
            className="rounded-lg border border-line bg-surface-alt px-3 py-1 font-mono text-xs font-medium text-ink tabular-nums"
          >
            {timeLabel}
          </div>
        </div>

        <div className="radar-grid relative h-28 overflow-hidden rounded-xl border border-line sm:h-32">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div className="relative h-24 w-24 rounded-full border border-[var(--theme-radar-ring)] sm:h-28 sm:w-28">
              <div className="radar-sweep absolute inset-0 rounded-full opacity-90" />
              <div className="absolute inset-4 rounded-full border border-[var(--theme-radar-ring)]" />
              <div className="absolute inset-8 rounded-full border border-[var(--theme-radar-ring)] opacity-70" />
              <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_14px_var(--theme-accent)]" />
            </div>
          </div>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[var(--theme-radar-ring)] opacity-40"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[var(--theme-radar-ring)] opacity-40"
          />

          <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2 font-mono text-[10px]">
            <p className="truncate text-ink-muted">10.3157° N, 123.8854° E</p>
            <p className="shrink-0 font-medium uppercase tracking-wider text-accent-text">
              <span className="hidden sm:inline">BSIT · </span>CTU-Naga ·{' '}
              {projectCount} Shipped
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
