export type SafeTextBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'code'; language: string; code: string };

export interface StackGroup {
  order: number;
  label: string;
  rationale: string;
  tools: string[];
}

export type ProjectStackGroup = Omit<StackGroup, 'order'>;

export interface WalkthroughImage {
  url: string;
  alt: string;
  width: number;
  height: number;
}

export interface WalkthroughSnippet {
  label: string;
  command: string;
  previewLines: string[];
}

export interface WalkthroughStep {
  index: number;
  label: string;
  title: string;
  caption: string;
  highlights: string[];
  images: WalkthroughImage[];
  snippet: WalkthroughSnippet | null;
}

export interface ProfileTimelineEntry {
  period: string;
  title: string;
  organization: string;
  kind: 'education' | 'experience';
  summary: string;
  highlights: string[];
}

export interface ProfileCredential {
  title: string;
  issuer: string;
  year: string;
  url: string | null;
  fileUrl: string | null;
}

export interface ProfileTestimonial {
  quote: string;
  author: string;
  role: string;
}

export interface SiteProfile {
  name: string;
  role: string;
  location: string;
  availability: string;
  headline: string;
  bio: string;
  githubUrl: string;
  email: string | null;
  linkedinUrl: string | null;
  avatarUrl: string | null;
  resumeUrl: string | null;
  aboutParagraphs: string[];
  languagesSpoken: string[];
  strengths: string[];
  timeline: ProfileTimelineEntry[];
  credentials: ProfileCredential[];
  testimonials: ProfileTestimonial[];
}

export interface ProjectDemoVideo {
  mp4Url: string;
  webmUrl: string | null;
  posterUrl: string;
  caption: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  summary: string;
  tagline: string | null;
  category: 'live' | 'private-system' | 'open-source';
  detailTier: 'walkthrough' | 'compact';
  sourceVisibility: 'public' | 'showcase-only';
  featured: boolean;
  repoUrl: string | null;
  liveUrl: string | null;
  language: string | null;
  updatedAt: string | null;
  tags: string[];
  stackGroups: ProjectStackGroup[];
  walkthroughSteps: WalkthroughStep[];
  demoVideo: ProjectDemoVideo | null;
  caseStudyBlocks: SafeTextBlock[];
}

export interface PortfolioData {
  profile: SiteProfile;
  stackGroups: StackGroup[];
  projects: ProjectItem[];
  dataSource: 'sanity' | 'seed';
}
