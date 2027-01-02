import { createClient } from '@sanity/client';
import { sanitizeBareEmail, sanitizeUrl } from '@/lib/security/sanitize';
import type {
  PortfolioData,
  ProfileCredential,
  ProfileTestimonial,
  ProfileTimelineEntry,
  ProjectDemoVideo,
  ProjectItem,
  ProjectStackGroup,
  SafeTextBlock,
  SiteProfile,
  StackGroup,
  WalkthroughImage,
  WalkthroughStep,
} from './types';

export interface SanityConfig {
  projectId: string;
  dataset: string;
  apiVersion: string;
}

const DEFAULT_DATASET = 'production';
const DEFAULT_API_VERSION = '2026-12-01';

const PORTFOLIO_QUERY = `{
  "profile": *[_type == "siteProfile" && _id == "siteProfile"][0]{
    name,
    role,
    location,
    availability,
    headline,
    bio,
    githubUrl,
    email,
    linkedinUrl,
    "avatarUrl": avatar.asset->url,
    "resumeUrl": resumeFile.asset->url,
    aboutParagraphs,
    languagesSpoken,
    strengths,
    timeline[]{period, title, organization, kind, summary, highlights},
    credentials[]{title, issuer, year, url, "fileUrl": certificateFile.asset->url},
    testimonials[]{quote, author, role}
  },
  "stackGroups": *[_type == "stackGroup"] | order(order asc){
    order,
    label,
    rationale,
    tools
  },
  "projects": *[_type == "project"]{
    "slug": slug.current,
    title,
    summary,
    tagline,
    category,
    detailTier,
    sourceVisibility,
    featured,
    repoUrl,
    liveUrl,
    language,
    updatedAt,
    tags,
    stackGroups[]{label, rationale, tools},
    walkthroughSteps[]{
      index,
      label,
      title,
      caption,
      highlights,
      images[]{url, alt, width, height},
      snippet{label, command, previewLines}
    },
    demoVideo{mp4Url, webmUrl, posterUrl, caption},
    caseStudyBlocks[]{type, level, text, items, language, code}
  }
}`;

export function getSanityConfig(
  env: Record<string, string | undefined> = process.env,
): SanityConfig {
  const projectId = env.PUBLIC_SANITY_PROJECT_ID?.trim();
  if (!projectId) {
    throw new Error(
      'Missing required environment variable: PUBLIC_SANITY_PROJECT_ID',
    );
  }
  return {
    projectId,
    dataset: env.PUBLIC_SANITY_DATASET?.trim() || DEFAULT_DATASET,
    apiVersion: env.PUBLIC_SANITY_API_VERSION?.trim() || DEFAULT_API_VERSION,
  };
}

interface RawPortfolioResult {
  profile: Record<string, unknown> | null;
  stackGroups: StackGroup[] | null;
  projects: Array<Record<string, unknown>> | null;
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asStringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
}

function mapTimeline(raw: unknown): ProfileTimelineEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => {
      const record = (entry ?? {}) as Record<string, unknown>;
      const title = asString(record.title).trim();
      const period = asString(record.period).trim();
      if (!title || !period) return null;
      return {
        period,
        title,
        organization: asString(record.organization),
        kind: record.kind === 'education' ? 'education' : 'experience',
        summary: asString(record.summary),
        highlights: asStringList(record.highlights),
      } satisfies ProfileTimelineEntry;
    })
    .filter((entry): entry is ProfileTimelineEntry => entry !== null);
}

function mapCredentials(raw: unknown): ProfileCredential[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => {
      const record = (entry ?? {}) as Record<string, unknown>;
      const title = asString(record.title).trim();
      if (!title) return null;
      return {
        title,
        issuer: asString(record.issuer),
        year: asString(record.year),
        url: sanitizeUrl(asString(record.url, '') || null),
        fileUrl: sanitizeUrl(asString(record.fileUrl, '') || null),
      } satisfies ProfileCredential;
    })
    .filter((entry): entry is ProfileCredential => entry !== null);
}

function mapTestimonials(raw: unknown): ProfileTestimonial[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => {
      const record = (entry ?? {}) as Record<string, unknown>;
      const quote = asString(record.quote).trim();
      const author = asString(record.author).trim();
      if (!quote || !author) return null;
      return {
        quote,
        author,
        role: asString(record.role),
      } satisfies ProfileTestimonial;
    })
    .filter((entry): entry is ProfileTestimonial => entry !== null);
}

function mapProfile(raw: Record<string, unknown>): SiteProfile {
  return {
    name: asString(raw.name),
    role: asString(raw.role),
    location: asString(raw.location),
    availability: asString(raw.availability),
    headline: asString(raw.headline),
    bio: asString(raw.bio),
    githubUrl:
      sanitizeUrl(asString(raw.githubUrl)) ?? 'https://github.com/donaldobeso',
    email: sanitizeBareEmail(asString(raw.email, '') || null),
    linkedinUrl: sanitizeUrl(asString(raw.linkedinUrl, '') || null),
    avatarUrl: sanitizeUrl(asString(raw.avatarUrl, '') || null),
    resumeUrl: sanitizeUrl(asString(raw.resumeUrl, '') || null),
    aboutParagraphs: asStringList(raw.aboutParagraphs),
    languagesSpoken: asStringList(raw.languagesSpoken),
    strengths: asStringList(raw.strengths),
    timeline: mapTimeline(raw.timeline),
    credentials: mapCredentials(raw.credentials),
    testimonials: mapTestimonials(raw.testimonials),
  };
}

function mapWalkthroughSteps(raw: unknown): WalkthroughStep[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((entry, idx) => {
    const step = (entry ?? {}) as Record<string, unknown>;
    const rawImages = Array.isArray(step.images) ? step.images : [];
    const images: WalkthroughImage[] = rawImages
      .map((img) => {
        const record = (img ?? {}) as Record<string, unknown>;
        const safeUrl = sanitizeUrl(asString(record.url, '') || null);
        if (!safeUrl) return null;
        return {
          url: safeUrl,
          alt: asString(record.alt),
          width: Number(record.width) || 1440,
          height: Number(record.height) || 900,
        };
      })
      .filter((img): img is WalkthroughImage => img !== null);

    const rawSnippet = step.snippet as Record<string, unknown> | null;
    const snippet =
      rawSnippet && typeof rawSnippet.command === 'string'
        ? {
            label: asString(rawSnippet.label),
            command: rawSnippet.command,
            previewLines: Array.isArray(rawSnippet.previewLines)
              ? rawSnippet.previewLines.filter(
                  (line): line is string => typeof line === 'string',
                )
              : [],
          }
        : null;

    return {
      index: Number(step.index) || idx + 1,
      label: asString(step.label),
      title: asString(step.title),
      caption: asString(step.caption),
      highlights: Array.isArray(step.highlights)
        ? step.highlights.filter((h): h is string => typeof h === 'string')
        : [],
      images,
      snippet,
    };
  });
}

function mapDemoVideo(raw: unknown): ProjectDemoVideo | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;
  const mp4Url = sanitizeUrl(asString(record.mp4Url, '') || null);
  const posterUrl = sanitizeUrl(asString(record.posterUrl, '') || null);
  if (!mp4Url || !posterUrl) return null;
  return {
    mp4Url,
    webmUrl: sanitizeUrl(asString(record.webmUrl, '') || null),
    posterUrl,
    caption: asString(record.caption),
  };
}

function mapProject(raw: Record<string, unknown>): ProjectItem {
  const category = raw.category;
  const detailTier = raw.detailTier;
  const sourceVisibility = raw.sourceVisibility;
  return {
    slug: asString(raw.slug),
    title: asString(raw.title),
    summary: asString(raw.summary),
    tagline: asString(raw.tagline, '') || null,
    category:
      category === 'live' ||
      category === 'private-system' ||
      category === 'open-source'
        ? category
        : 'open-source',
    detailTier: detailTier === 'walkthrough' ? 'walkthrough' : 'compact',
    sourceVisibility:
      sourceVisibility === 'showcase-only' ? 'showcase-only' : 'public',
    featured: Boolean(raw.featured),
    repoUrl: sanitizeUrl(asString(raw.repoUrl, '') || null),
    liveUrl: sanitizeUrl(asString(raw.liveUrl, '') || null),
    language: asString(raw.language, '') || null,
    updatedAt: asString(raw.updatedAt, '') || null,
    tags: Array.isArray(raw.tags)
      ? raw.tags.filter((tag): tag is string => typeof tag === 'string')
      : [],
    stackGroups: Array.isArray(raw.stackGroups)
      ? (raw.stackGroups as ProjectStackGroup[])
      : [],
    walkthroughSteps: mapWalkthroughSteps(raw.walkthroughSteps),
    demoVideo: mapDemoVideo(raw.demoVideo),
    caseStudyBlocks: Array.isArray(raw.caseStudyBlocks)
      ? (raw.caseStudyBlocks as SafeTextBlock[])
      : [],
  };
}

export async function fetchSanityPortfolio(
  config: SanityConfig,
): Promise<PortfolioData | null> {
  const client = createClient({
    ...config,
    useCdn: false,
    perspective: 'published',
  });

  const result = await client.fetch<RawPortfolioResult>(PORTFOLIO_QUERY);
  if (!result.profile) return null;

  return {
    profile: mapProfile(result.profile),
    stackGroups: Array.isArray(result.stackGroups) ? result.stackGroups : [],
    projects: Array.isArray(result.projects)
      ? result.projects.map(mapProject)
      : [],
    dataSource: 'sanity',
  };
}
