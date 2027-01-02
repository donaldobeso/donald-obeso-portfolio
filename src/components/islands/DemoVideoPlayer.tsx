import { useReducedMotion } from 'motion/react';
import { ArrowUpRight, Play } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ProjectDemoVideo } from '@/lib/content/types';

interface Props {
  demoVideo: ProjectDemoVideo;
  liveUrl: string | null;
  projectTitle: string;
}

export default function DemoVideoPlayer({
  demoVideo,
  liveUrl,
  projectTitle,
}: Props) {
  const prefersReducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion) return;
    video.play().catch(() => {
      // Autoplay can be blocked by browser policy; native controls remain active.
    });
  }, [prefersReducedMotion]);

  const displayHost = liveUrl
    ? liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
    : null;

  return (
    <section
      aria-label={`${projectTitle} live walkthrough video`}
      className="space-y-3"
    >
      <div className="media-bezel overflow-hidden rounded-xl shadow-2xl">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-bezel-line px-4 py-2.5 font-mono text-[11px] text-bezel-muted">
          <Play
            className="h-3.5 w-3.5 shrink-0 text-[#34d399]"
            aria-hidden="true"
          />
          <span className="uppercase tracking-[0.12em] text-bezel-ink">
            Live Guest Walkthrough
          </span>
          {liveUrl && displayHost && (
            <>
              <span aria-hidden="true" className="text-bezel-muted">
                ·
              </span>
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-w-0 items-center gap-1 font-medium text-[#34d399] underline decoration-[#34d399]/75 underline-offset-4 transition-colors hover:text-[#6ee7b7] hover:decoration-[#6ee7b7]"
              >
                <span className="truncate">{displayHost}</span>
                <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            </>
          )}
        </div>

        <video
          ref={videoRef}
          muted
          loop
          playsInline
          controls
          preload="metadata"
          poster={demoVideo.posterUrl}
          aria-label={`${projectTitle} guest walkthrough recording`}
          className="aspect-video w-full bg-black object-cover"
        >
          <source src={demoVideo.mp4Url} type="video/mp4" />
          {demoVideo.webmUrl && (
            <source src={demoVideo.webmUrl} type="video/webm" />
          )}
          Your browser does not support embedded video playback.
        </video>
      </div>

      <p className="font-mono text-xs leading-relaxed text-ink-muted">
        {demoVideo.caption} Staff dashboards appear in the interactive 5-role
        screenshot walkthrough below.
      </p>
    </section>
  );
}
