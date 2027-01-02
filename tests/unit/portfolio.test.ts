import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildSeedDocuments } from '../../scripts/seed-sanity.mjs';
import seedProjects from '../../scripts/seed-data/projects.json';
import seedProfile from '../../scripts/seed-data/siteProfile.json';
import seedStackGroups from '../../scripts/seed-data/stackGroups.json';
import { getPortfolioData, sortProjects } from '@/lib/content';
import { getSanityConfig } from '@/lib/content/sanity';
import type { ProjectItem, SiteProfile, StackGroup } from '@/lib/content/types';
import { sanitizeBareEmail, sanitizeUrl } from '@/lib/security/sanitize';
import {
  getActiveContactLinks,
  getSafeAvatarUrl,
} from '@/lib/ui/profile-slots';
import { getProjectsForStackGroup } from '@/lib/ui/skill-links';

function makeProject(overrides: Partial<ProjectItem>): ProjectItem {
  return {
    slug: 'sample',
    title: 'Sample',
    summary: 'Sample summary',
    tagline: null,
    category: 'open-source',
    detailTier: 'compact',
    sourceVisibility: 'public',
    featured: false,
    repoUrl: null,
    liveUrl: null,
    language: null,
    updatedAt: null,
    tags: [],
    stackGroups: [],
    walkthroughSteps: [],
    demoVideo: null,
    caseStudyBlocks: [],
    ...overrides,
  };
}

function makeProfile(overrides: Partial<SiteProfile> = {}): SiteProfile {
  return {
    name: 'Donald Obeso',
    role: 'Developer',
    location: 'Cebu, Philippines',
    availability: 'Open to roles',
    headline: 'Headline',
    bio: 'Bio',
    githubUrl: 'https://github.com/donaldobeso',
    email: null,
    linkedinUrl: null,
    avatarUrl: null,
    resumeUrl: null,
    aboutParagraphs: [],
    languagesSpoken: [],
    strengths: [],
    timeline: [],
    credentials: [],
    testimonials: [],
    ...overrides,
  };
}

describe('sanitizeUrl', () => {
  it('allows https, mailto, and single-leading-slash relative paths', () => {
    expect(sanitizeUrl('https://github.com/donaldobeso')).toBe(
      'https://github.com/donaldobeso',
    );
    expect(sanitizeUrl('mailto:hi@example.com')).toBe('mailto:hi@example.com');
    expect(sanitizeUrl('/projects/ignition-kit')).toBe(
      '/projects/ignition-kit',
    );
  });

  it('rejects empty values and unsafe or insecure schemes', () => {
    for (const value of [
      null,
      undefined,
      '',
      '   ',
      'javascript:alert(1)',
      'data:text/html,<svg>',
      'vbscript:msgbox(1)',
      'http://insecure.example',
      '//evil.example/path',
    ]) {
      expect(sanitizeUrl(value)).toBeNull();
    }
  });
});

describe('sanitizeBareEmail', () => {
  it('strips accidental mailto prefix and returns bare email address', () => {
    expect(sanitizeBareEmail('hi@example.com')).toBe('hi@example.com');
    expect(sanitizeBareEmail('mailto:hi@example.com')).toBe('hi@example.com');
    expect(sanitizeBareEmail('  not-an-email  ')).toBeNull();
    expect(sanitizeBareEmail('javascript:alert(1)')).toBeNull();
    expect(sanitizeBareEmail(null)).toBeNull();
  });
});

describe('sortProjects', () => {
  it('orders featured first, then updatedAt desc (nulls last), then title asc', () => {
    const sorted = sortProjects([
      makeProject({ slug: 'zeta', title: 'Zeta', updatedAt: '2026-05-01' }),
      makeProject({ slug: 'alpha', title: 'Alpha', updatedAt: '2026-05-01' }),
      makeProject({ slug: 'no-date', title: 'No Date', updatedAt: null }),
      makeProject({ slug: 'newer', title: 'Newer', updatedAt: '2026-11-01' }),
      makeProject({
        slug: 'feat-b',
        title: 'Featured B',
        featured: true,
        updatedAt: '2026-01-01',
      }),
      makeProject({
        slug: 'feat-a',
        title: 'Featured A',
        featured: true,
        updatedAt: '2026-12-01',
      }),
    ]);

    expect(sorted.map((item) => item.slug)).toEqual([
      'feat-a',
      'feat-b',
      'newer',
      'alpha',
      'zeta',
      'no-date',
    ]);
  });
});

describe('getSanityConfig', () => {
  it('fails fast naming PUBLIC_SANITY_PROJECT_ID without echoing values', () => {
    expect(() => getSanityConfig({})).toThrow(/PUBLIC_SANITY_PROJECT_ID/);
  });

  it('returns default dataset and apiVersion when project id is set', () => {
    expect(getSanityConfig({ PUBLIC_SANITY_PROJECT_ID: '415z4r4v' })).toEqual({
      projectId: '415z4r4v',
      dataset: 'production',
      apiVersion: '2026-12-01',
    });
  });
});

describe('seed portfolio data', () => {
  it('loads valid profile, 4 ordered skill groups, and all 4 initial projects', async () => {
    const prev = process.env.SANITY_USE_SEED_FALLBACK;
    process.env.SANITY_USE_SEED_FALLBACK = 'true';
    try {
      const data = await getPortfolioData();
      expect(data.dataSource).toBe('seed');
      expect(data.profile.email).toBe('donaldobeso15@gmail.com');
      expect(data.profile.linkedinUrl).toBeNull();
      expect(data.profile.avatarUrl).toBeNull();
      expect(data.profile.resumeUrl).toBeNull();
      expect(data.profile.aboutParagraphs.length).toBeGreaterThanOrEqual(3);
      expect(data.profile.languagesSpoken).toEqual([
        'English',
        'Filipino',
        'Cebuano',
      ]);
      expect(data.profile.strengths.length).toBeGreaterThanOrEqual(4);
      expect(data.profile.timeline).toHaveLength(2);
      expect(data.profile.timeline[0]?.period).toBe('2023 — 2027');
      expect(data.profile.timeline[0]?.summary).toContain('IT-related field');
      expect(data.profile.timeline[0]?.organization).toContain(
        'Cebu Technological University',
      );
      expect(data.profile.timeline[0]?.highlights).toContain(
        'Enterprise Resource Planning (ERP)',
      );
      expect(data.profile.timeline[0]?.highlights).not.toContain(
        'Data Structures & Algorithms',
      );
      expect(data.profile.credentials).toEqual([]);
      expect(data.profile.testimonials).toEqual([]);

      const serializedProfile = JSON.stringify(data.profile).toLowerCase();
      for (const secret of ['0929', '0922', 'lipata', 'minglanilla']) {
        expect(serializedProfile).not.toContain(secret);
      }

      expect(data.stackGroups).toHaveLength(4);
      expect(data.stackGroups.map((group) => group.order)).toEqual([
        1, 2, 3, 4,
      ]);
      const allTools = data.stackGroups.flatMap((group) => group.tools);
      for (const tool of [
        'TypeScript',
        'React 19',
        'Astro',
        'Supabase',
        'PostgreSQL 17',
        'Vercel',
        'Sanity CMS',
        'Google Workspace',
        'Microsoft Office',
      ]) {
        expect(allTools).toContain(tool);
      }

      const slugs = data.projects.map((project) => project.slug);
      expect(new Set(slugs).size).toBe(4);
      expect(slugs).toContain('ignition-kit');
      expect(slugs).toContain('kleentech');
      expect(slugs).toContain('studysync');
      expect(slugs).toContain('pet-adoption-system-vb-net');
      for (const slug of slugs) {
        expect(slug).toMatch(/^[a-z0-9-]+$/);
      }

      const kleentech = data.projects.find((p) => p.slug === 'kleentech');
      expect(kleentech?.sourceVisibility).toBe('showcase-only');
      expect(kleentech?.walkthroughSteps).toHaveLength(5);
      expect(kleentech?.demoVideo?.mp4Url).toBe(
        '/videos/kleentech-walkthrough.mp4',
      );
      expect(kleentech?.demoVideo?.webmUrl).toBe(
        '/videos/kleentech-walkthrough.webm',
      );
      const imageCount =
        kleentech?.walkthroughSteps.reduce(
          (sum, step) => sum + step.images.length,
          0,
        ) ?? 0;
      expect(imageCount).toBe(10);

      const ignitionKit = data.projects.find((p) => p.slug === 'ignition-kit');
      expect(ignitionKit?.walkthroughSteps).toHaveLength(7);
      expect(ignitionKit?.demoVideo).toBeNull();

      const studysync = data.projects.find((p) => p.slug === 'studysync');
      expect(studysync?.detailTier).toBe('compact');
      expect(studysync?.demoVideo).toBeNull();
      expect(studysync?.summary.toLowerCase()).not.toContain('null');
      expect(studysync?.summary.length).toBeGreaterThan(10);

      const serializedProjects = JSON.stringify(data.projects);
      for (const internalDetail of [
        '29 tables',
        'audit_logs',
        'SECURITY DEFINER',
        'IP allowlisting',
        '5-attempt',
        'branch_id',
        'SHA-256 tracking',
      ]) {
        expect(serializedProjects).not.toContain(internalDetail);
      }
    } finally {
      if (prev === undefined) {
        delete process.env.SANITY_USE_SEED_FALLBACK;
      } else {
        process.env.SANITY_USE_SEED_FALLBACK = prev;
      }
    }
  });
});

describe('profile optional slots', () => {
  it('returns only GitHub and null avatar when all optional slots are null', () => {
    const profile = makeProfile();
    expect(getActiveContactLinks(profile)).toEqual([
      {
        kind: 'github',
        label: 'GitHub',
        href: 'https://github.com/donaldobeso',
        external: true,
      },
    ]);
    expect(getSafeAvatarUrl(profile)).toBeNull();
  });

  it('omits empty, whitespace, and unsafe optional slot values', () => {
    const profile = makeProfile({
      email: '   ',
      linkedinUrl: 'javascript:alert(1)',
      resumeUrl: '',
      avatarUrl: 'data:image/svg+xml,<svg>',
    });
    expect(getActiveContactLinks(profile).map((link) => link.kind)).toEqual([
      'github',
    ]);
    expect(getSafeAvatarUrl(profile)).toBeNull();
  });

  it('returns populated slots with a single mailto prefix', () => {
    const bare = makeProfile({
      email: 'hi@example.com',
      linkedinUrl: 'https://linkedin.com/in/donaldobeso',
      resumeUrl: 'https://cdn.sanity.io/files/demo/resume.pdf',
      avatarUrl: 'https://cdn.sanity.io/images/demo/avatar.webp',
    });
    expect(getActiveContactLinks(bare)).toEqual([
      {
        kind: 'github',
        label: 'GitHub',
        href: 'https://github.com/donaldobeso',
        external: true,
      },
      {
        kind: 'email',
        label: 'Email',
        href: 'mailto:hi@example.com',
        external: false,
      },
      {
        kind: 'linkedin',
        label: 'LinkedIn',
        href: 'https://linkedin.com/in/donaldobeso',
        external: true,
      },
      {
        kind: 'resume',
        label: 'Resume PDF',
        href: 'https://cdn.sanity.io/files/demo/resume.pdf',
        external: true,
      },
    ]);
    expect(getSafeAvatarUrl(bare)).toBe(
      'https://cdn.sanity.io/images/demo/avatar.webp',
    );

    const prefixed = makeProfile({ email: 'mailto:hi@example.com' });
    expect(
      getActiveContactLinks(prefixed).find((link) => link.kind === 'email')
        ?.href,
    ).toBe('mailto:hi@example.com');
  });
});

describe('getProjectsForStackGroup', () => {
  it('links each seeded stack group to the exact matching projects', async () => {
    const prev = process.env.SANITY_USE_SEED_FALLBACK;
    process.env.SANITY_USE_SEED_FALLBACK = 'true';
    try {
      const data = await getPortfolioData();
      const byLabel = new Map(
        data.stackGroups.map((group) => [
          group.label,
          getProjectsForStackGroup(group, data.projects).map(
            (project) => project.slug,
          ),
        ]),
      );

      expect(byLabel.get('Languages & Web')).toEqual([
        'ignition-kit',
        'kleentech',
      ]);
      expect(byLabel.get('Backend, Data & .NET')).toEqual([
        'kleentech',
        'studysync',
        'pet-adoption-system-vb-net',
      ]);
      expect(byLabel.get('Dev Tools & Cloud')).toEqual([
        'ignition-kit',
        'kleentech',
      ]);
      expect(byLabel.get('Productivity & General')).toEqual([]);
    } finally {
      if (prev === undefined) {
        delete process.env.SANITY_USE_SEED_FALLBACK;
      } else {
        process.env.SANITY_USE_SEED_FALLBACK = prev;
      }
    }
  });

  it('links future custom projects dynamically without hardcoded slugs', () => {
    const group = {
      order: 2,
      label: 'Backend, Cloud & Database',
      rationale: 'Relational data and cloud sync.',
      tools: ['PostgreSQL 17', 'Supabase'],
    };
    const futureProject = makeProject({
      slug: 'future-uptime-monitor',
      title: 'Uptime Monitor',
      tags: ['PostgreSQL', 'API'],
    });
    expect(getProjectsForStackGroup(group, [futureProject])).toEqual([
      { slug: 'future-uptime-monitor', title: 'Uptime Monitor' },
    ]);
  });
});

describe('buildSeedDocuments', () => {
  it('transforms seed data into 9 valid Sanity documents with no null optional fields and unique _key values', () => {
    const docs = buildSeedDocuments({
      profile: seedProfile as SiteProfile,
      stackGroups: seedStackGroups as StackGroup[],
      projects: seedProjects as ProjectItem[],
    });

    expect(docs).toHaveLength(9);
    const ids = docs.map((doc) => doc._id);
    expect(new Set(ids).size).toBe(9);
    expect(ids).toContain('siteProfile');
    expect(ids).toContain('stackGroup-1');
    expect(ids).toContain('project-kleentech');

    const profileDoc = docs.find((doc) => doc._id === 'siteProfile');
    expect(profileDoc?.email).toBe('donaldobeso15@gmail.com');
    expect(profileDoc).not.toHaveProperty('linkedinUrl');
    expect(profileDoc).not.toHaveProperty('avatarUrl');
    expect(profileDoc).not.toHaveProperty('resumeUrl');

    const kleentechDoc = docs.find((doc) => doc._id === 'project-kleentech');
    expect(kleentechDoc?.slug).toEqual({ _type: 'slug', current: 'kleentech' });
    expect(kleentechDoc?.demoVideo).toBeTruthy();

    const studysyncDoc = docs.find((doc) => doc._id === 'project-studysync');
    expect(studysyncDoc).not.toHaveProperty('liveUrl');
    expect(studysyncDoc).not.toHaveProperty('demoVideo');

    const assertClean = (value: unknown, pathLabel: string) => {
      expect(value, pathLabel).not.toBeNull();
      if (Array.isArray(value)) {
        const keys = new Set<string>();
        value.forEach((item, idx) => {
          if (item && typeof item === 'object') {
            const key = (item as Record<string, unknown>)._key;
            expect(typeof key, `${pathLabel}[${idx}]._key`).toBe('string');
            expect(keys.has(key as string), `${pathLabel}[${idx}] dup`).toBe(
              false,
            );
            keys.add(key as string);
          }
          assertClean(item, `${pathLabel}[${idx}]`);
        });
      } else if (value && typeof value === 'object') {
        for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
          assertClean(v, `${pathLabel}.${k}`);
        }
      }
    };

    for (const doc of docs) {
      assertClean(doc, String(doc._id));
    }
  });
});

describe('vercel.json security headers', () => {
  it('defines split public vs /studio CSP without unsafe-inline scripts and keeps Studio unindexed', () => {
    const raw = fs.readFileSync(
      path.resolve(process.cwd(), 'vercel.json'),
      'utf8',
    );
    const config = JSON.parse(raw) as {
      headers: Array<{
        source: string;
        headers: Array<{ key: string; value: string }>;
      }>;
    };

    const getHeader = (source: string, key: string) =>
      config.headers
        .find((rule) => rule.source === source)
        ?.headers.find((h) => h.key.toLowerCase() === key.toLowerCase())?.value;

    const sources = config.headers.map((rule) => rule.source);
    expect(sources.indexOf('/(.*)')).toBe(0);
    expect(sources.indexOf('/studio')).toBeGreaterThan(0);
    expect(sources.indexOf('/studio/(.*)')).toBeGreaterThan(0);

    const publicCsp = getHeader('/(.*)', 'Content-Security-Policy') ?? '';
    expect(publicCsp).toContain("media-src 'self'");
    expect(publicCsp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(getHeader('/(.*)', 'Strict-Transport-Security')).toContain(
      'max-age=',
    );
    expect(getHeader('/(.*)', 'X-Content-Type-Options')).toBe('nosniff');
    expect(getHeader('/(.*)', 'Referrer-Policy')).toBe(
      'strict-origin-when-cross-origin',
    );
    expect(getHeader('/(.*)', 'Permissions-Policy')).toContain('camera=()');

    for (const studioRoute of ['/studio', '/studio/(.*)']) {
      const studioCsp = getHeader(studioRoute, 'Content-Security-Policy') ?? '';
      expect(studioCsp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
      expect(studioCsp).toContain('design-system-static.sanity.io');
      expect(getHeader(studioRoute, 'X-Robots-Tag')).toBe('noindex, nofollow');
      expect(getHeader(studioRoute, 'Cache-Control')).toBe('private, no-store');
    }
  });

  it('keeps Sanity-backed SSR routes fresh without stale edge HTML caching', () => {
    const middlewareSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/middleware.ts'),
      'utf8',
    );
    expect(middlewareSrc).not.toContain('s-maxage');
    expect(middlewareSrc).not.toContain('stale-while-revalidate');
    expect(middlewareSrc).toContain("'CDN-Cache-Control', 'no-store'");

    const sanitySrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/lib/content/sanity.ts'),
      'utf8',
    );
    expect(sanitySrc).toContain('useCdn: false');
  });
});
