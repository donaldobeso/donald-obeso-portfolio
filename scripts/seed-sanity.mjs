import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SEED_DIR = path.join(SCRIPT_DIR, 'seed-data');

function nonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function buildProfileDocument(profile) {
  const doc = {
    _id: 'siteProfile',
    _type: 'siteProfile',
    name: profile.name,
    role: profile.role,
    location: profile.location,
    availability: profile.availability,
    headline: profile.headline,
    bio: profile.bio,
    githubUrl: profile.githubUrl,
    aboutParagraphs: Array.isArray(profile.aboutParagraphs)
      ? profile.aboutParagraphs
      : [],
    languagesSpoken: Array.isArray(profile.languagesSpoken)
      ? profile.languagesSpoken
      : [],
    strengths: Array.isArray(profile.strengths) ? profile.strengths : [],
    timeline: Array.isArray(profile.timeline)
      ? profile.timeline.map((entry, idx) => {
          const item = {
            _key: `timeline-${idx + 1}`,
            period: entry.period,
            title: entry.title,
            organization: entry.organization,
            kind: entry.kind,
            highlights: Array.isArray(entry.highlights) ? entry.highlights : [],
          };
          const summary = nonEmptyString(entry.summary);
          if (summary) item.summary = summary;
          return item;
        })
      : [],
    credentials: Array.isArray(profile.credentials)
      ? profile.credentials.map((cred, idx) => {
          const item = {
            _key: `credential-${idx + 1}`,
            title: cred.title,
            issuer: cred.issuer,
            year: cred.year,
          };
          const url = nonEmptyString(cred.url);
          if (url) item.url = url;
          return item;
        })
      : [],
    testimonials: Array.isArray(profile.testimonials)
      ? profile.testimonials.map((entry, idx) => ({
          _key: `testimonial-${idx + 1}`,
          quote: entry.quote,
          author: entry.author,
          role: entry.role,
        }))
      : [],
  };

  const email = nonEmptyString(profile.email);
  if (email) doc.email = email;

  const linkedinUrl = nonEmptyString(profile.linkedinUrl);
  if (linkedinUrl) doc.linkedinUrl = linkedinUrl;

  return doc;
}

function buildStackGroupDocument(group) {
  return {
    _id: `stackGroup-${group.order}`,
    _type: 'stackGroup',
    order: group.order,
    label: group.label,
    rationale: group.rationale,
    tools: Array.isArray(group.tools) ? group.tools : [],
  };
}

function buildProjectDocument(project) {
  const doc = {
    _id: `project-${project.slug}`,
    _type: 'project',
    slug: {
      _type: 'slug',
      current: project.slug,
    },
    title: project.title,
    summary: project.summary,
    category: project.category,
    detailTier: project.detailTier,
    sourceVisibility: project.sourceVisibility,
    featured: Boolean(project.featured),
    tags: Array.isArray(project.tags) ? project.tags : [],
    stackGroups: Array.isArray(project.stackGroups)
      ? project.stackGroups.map((group, idx) => ({
          _key: `stack-${idx + 1}`,
          label: group.label,
          rationale: group.rationale,
          tools: Array.isArray(group.tools) ? group.tools : [],
        }))
      : [],
    walkthroughSteps: Array.isArray(project.walkthroughSteps)
      ? project.walkthroughSteps.map((step, stepIdx) => {
          const item = {
            _key: `step-${stepIdx + 1}`,
            index: step.index,
            label: step.label,
            title: step.title,
            caption: step.caption,
            highlights: Array.isArray(step.highlights) ? step.highlights : [],
            images: Array.isArray(step.images)
              ? step.images.map((img, imgIdx) => ({
                  _key: `step-${stepIdx + 1}-img-${imgIdx + 1}`,
                  url: img.url,
                  alt: img.alt,
                  width: img.width,
                  height: img.height,
                }))
              : [],
          };
          if (step.snippet && nonEmptyString(step.snippet.command)) {
            item.snippet = {
              label: step.snippet.label,
              command: step.snippet.command,
              previewLines: Array.isArray(step.snippet.previewLines)
                ? step.snippet.previewLines
                : [],
            };
          }
          return item;
        })
      : [],
    caseStudyBlocks: Array.isArray(project.caseStudyBlocks)
      ? project.caseStudyBlocks.map((block, idx) => {
          const item = {
            _key: `block-${idx + 1}`,
            type: block.type,
          };
          if (typeof block.level === 'number') item.level = block.level;
          const text = nonEmptyString(block.text);
          if (text) item.text = text;
          if (Array.isArray(block.items)) item.items = block.items;
          const language = nonEmptyString(block.language);
          if (language) item.language = language;
          const code = nonEmptyString(block.code);
          if (code) item.code = code;
          return item;
        })
      : [],
  };

  for (const field of [
    'tagline',
    'repoUrl',
    'liveUrl',
    'language',
    'updatedAt',
  ]) {
    const value = nonEmptyString(project[field]);
    if (value) doc[field] = value;
  }

  if (project.demoVideo && nonEmptyString(project.demoVideo.mp4Url)) {
    const video = {
      mp4Url: project.demoVideo.mp4Url.trim(),
      posterUrl: project.demoVideo.posterUrl,
      caption: project.demoVideo.caption,
    };
    const webmUrl = nonEmptyString(project.demoVideo.webmUrl);
    if (webmUrl) video.webmUrl = webmUrl;
    doc.demoVideo = video;
  }

  return doc;
}

export function buildSeedDocuments({ profile, stackGroups, projects }) {
  return [
    buildProfileDocument(profile),
    ...stackGroups.map(buildStackGroupDocument),
    ...projects.map(buildProjectDocument),
  ];
}

function loadSeedData() {
  return {
    profile: JSON.parse(
      fs.readFileSync(path.join(SEED_DIR, 'siteProfile.json'), 'utf8'),
    ),
    stackGroups: JSON.parse(
      fs.readFileSync(path.join(SEED_DIR, 'stackGroups.json'), 'utf8'),
    ),
    projects: JSON.parse(
      fs.readFileSync(path.join(SEED_DIR, 'projects.json'), 'utf8'),
    ),
  };
}

async function runSeed() {
  const { getCliClient } = await import('sanity/cli');
  const client = getCliClient({
    projectId: process.env.PUBLIC_SANITY_PROJECT_ID || '415z4r4v',
    dataset: process.env.PUBLIC_SANITY_DATASET || 'production',
    apiVersion: process.env.PUBLIC_SANITY_API_VERSION || '2026-12-01',
  });

  const docs = buildSeedDocuments(loadSeedData());
  const tx = client.transaction();
  for (const doc of docs) {
    tx.createOrReplace(doc);
  }
  await tx.commit();

  console.log(
    `Seeded ${docs.length} documents to ${client.config().projectId}/${client.config().dataset}:`,
  );
  for (const doc of docs) {
    console.log(`  - ${doc._id} (${doc._type})`);
  }
}

if (!process.env.VITEST && process.env.SANITY_SEED_IMPORT_ONLY !== 'true') {
  runSeed().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
