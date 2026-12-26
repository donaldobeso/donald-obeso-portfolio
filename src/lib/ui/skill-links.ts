import type { ProjectItem, StackGroup } from '@/lib/content/types';

export interface LinkedProject {
  slug: string;
  title: string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getSearchTerms(tool: string): string[] {
  const results: string[] = [];
  for (const part of tool.split('/')) {
    const normalized = part.trim().toLowerCase();
    if (!normalized) continue;
    results.push(normalized);
    const stem = normalized.replace(/\s+v?\d+(?:\.\d+)*$/i, '').trim();
    if (stem && stem !== normalized) {
      results.push(stem);
    }
  }
  return results;
}

function matchesTerm(corpus: string, term: string): boolean {
  const pattern = new RegExp(
    `(?<![a-z0-9_.])${escapeRegex(term)}(?![a-z0-9_#+])`,
    'i',
  );
  return pattern.test(corpus);
}

function buildProjectCorpus(project: ProjectItem): string {
  return [
    project.language ?? '',
    project.summary,
    ...project.tags,
    ...project.stackGroups.flatMap((group) => group.tools),
  ].join(' | ');
}

export function getProjectsForStackGroup(
  group: StackGroup,
  projects: readonly ProjectItem[],
): LinkedProject[] {
  const terms = group.tools.flatMap(getSearchTerms);
  if (terms.length === 0) return [];

  const seen = new Set<string>();
  const linked: LinkedProject[] = [];

  for (const project of projects) {
    if (seen.has(project.slug)) continue;
    const corpus = buildProjectCorpus(project);
    if (terms.some((term) => matchesTerm(corpus, term))) {
      seen.add(project.slug);
      linked.push({ slug: project.slug, title: project.title });
    }
  }

  return linked;
}
