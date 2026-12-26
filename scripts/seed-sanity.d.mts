import type { ProjectItem, SiteProfile, StackGroup } from '@/lib/content/types';

export function buildSeedDocuments(input: {
  profile: SiteProfile;
  stackGroups: StackGroup[];
  projects: ProjectItem[];
}): Array<Record<string, unknown>>;
