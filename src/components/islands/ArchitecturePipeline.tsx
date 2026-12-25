import { motion, useReducedMotion } from 'motion/react';
import { Database, GitBranch, Layout, Server } from 'lucide-react';

const NODES = [
  {
    id: 'ui',
    step: '01',
    title: 'Frontend UI',
    detail: 'React 19 · TypeScript · Tailwind',
    Icon: Layout,
  },
  {
    id: 'api',
    step: '02',
    title: 'Edge & APIs',
    detail: 'Deno Edge · Webhooks & Auth',
    Icon: Server,
  },
  {
    id: 'storage',
    step: '03',
    title: 'Database & RLS',
    detail: 'Supabase · PostgreSQL 17',
    Icon: Database,
  },
  {
    id: 'ci',
    step: '04',
    title: 'Testing & CI',
    detail: 'Vitest · Playwright · GitHub Actions',
    Icon: GitBranch,
  },
] as const;

export default function ArchitecturePipeline() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className="blueprint-tick-card rounded-xl border border-paper-300 bg-paper-100 p-5 sm:p-6"
      aria-label="Full-stack delivery pipeline: Frontend UI to Edge and APIs to Database and RLS to Verification and CI"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-paper-700">
          Full-Stack Delivery Pipeline
        </span>
        <span className="font-mono text-[11px] text-cyan-700">
          Typed UI · RLS Data · Automated CI
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-center">
        {NODES.map((node, idx) => {
          const Icon = node.Icon;
          return (
            <div key={node.id} className="contents">
              <div className="flex items-center gap-3 rounded-lg border border-paper-300 bg-paper-50 px-4 py-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-paper-300 bg-paper-100 text-paper-900">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-amber-700">
                    {node.step} · {node.title}
                  </p>
                  <p className="truncate text-xs font-medium text-paper-900">
                    {node.detail}
                  </p>
                </div>
              </div>

              {idx < NODES.length - 1 && (
                <div
                  aria-hidden="true"
                  className="hidden lg:flex items-center justify-center w-10"
                >
                  <svg
                    viewBox="0 0 40 16"
                    width="40"
                    height="16"
                    fill="none"
                    className="overflow-visible"
                  >
                    <line
                      x1="0"
                      y1="8"
                      x2="34"
                      y2="8"
                      stroke="currentColor"
                      strokeWidth="1.25"
                      className="text-paper-400"
                    />
                    <path
                      d="M31 4l5 4-5 4"
                      stroke="currentColor"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-paper-700"
                    />
                    {!prefersReducedMotion && (
                      <motion.circle
                        r="2.5"
                        cy="8"
                        className="fill-cyan-700"
                        initial={{ cx: 2, opacity: 0 }}
                        animate={{ cx: [2, 32], opacity: [0, 1, 0] }}
                        transition={{
                          duration: 2.2,
                          delay: idx * 0.45,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                      />
                    )}
                  </svg>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
