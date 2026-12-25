import seedProjects from '../../../scripts/seed-data/projects.json';
import seedProfile from '../../../scripts/seed-data/siteProfile.json';
import seedStackGroups from '../../../scripts/seed-data/stackGroups.json';
import { fetchSanityPortfolio, getSanityConfig } from './sanity';
import type {
  PortfolioData,
  ProjectItem,
  SiteProfile,
  StackGroup,
} from './types';

export function isSeedFallbackEnabled(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return env.SANITY_USE_SEED_FALLBACK === 'true';
}

export function sortProjects(projects: readonly ProjectItem[]): ProjectItem[] {
  return [...projects].sort((a, b) => {
    if (a.featured !== b.featured) {
      return a.featured ? -1 : 1;
    }
    if (a.updatedAt !== b.updatedAt) {
      if (!a.updatedAt) return 1;
      if (!b.updatedAt) return -1;
      return b.updatedAt.localeCompare(a.updatedAt);
    }
    return a.title.localeCompare(b.title);
  });
}

export function getSeedPortfolioData(): PortfolioData {
  const stackGroups = [...(seedStackGroups as StackGroup[])].sort(
    (a, b) => a.order - b.order,
  );
  return {
    profile: seedProfile as SiteProfile,
    stackGroups,
    projects: sortProjects(seedProjects as ProjectItem[]),
    dataSource: 'seed',
  };
}

export async function getPortfolioData(): Promise<PortfolioData> {
  if (isSeedFallbackEnabled()) {
    return getSeedPortfolioData();
  }

  const config = getSanityConfig();
  const data = await fetchSanityPortfolio(config);
  if (!data) {
    return getSeedPortfolioData();
  }

  return {
    ...data,
    projects: sortProjects(data.projects),
  };
}

export async function getProjectBySlug(slug: string): Promise<{
  project: ProjectItem | null;
  profile: SiteProfile;
  stackGroups: StackGroup[];
  allProjects: ProjectItem[];
}> {
  const data = await getPortfolioData();
  const project = data.projects.find((item) => item.slug === slug) ?? null;
  return {
    project,
    profile: data.profile,
    stackGroups: data.stackGroups,
    allProjects: data.projects,
  };
}
