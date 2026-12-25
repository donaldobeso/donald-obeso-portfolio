import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const REPO = 'donaldobeso/Kleentech-Auto-Detailing-Multi-Branch-Operations';
const SOURCE_DIR = 'docs/screenshots';
const OUTPUT_DIR = path.resolve('public/images/projects/kleentech');
const PROJECTS_JSON_PATH = path.resolve('scripts/seed-data/projects.json');
const LANDING_FILE = 'screenshot_customer-landing-page.png';
const LANDING_MAX_BYTES = 250 * 1024;

const SCREENSHOTS = [
  'screenshot_customer-landing-page.png',
  'screenshot_customer_booking-form.png',
  'screenshot_customer-appointment.png',
  'screenshot_customer_membership.png',
  'screenshot_receptionist_darkmode.png',
  'screenshot_receptionist_lightmode.png',
  'screenshot_technician.png',
  'screenshot_technician-mobile.png',
  'screenshot_branch-manager.png',
  'screenshot_super-admin.png',
];

async function downloadScreenshot(filename) {
  const apiPath = `repos/${REPO}/contents/${SOURCE_DIR}/${filename}`;
  try {
    return execFileSync(
      'gh',
      ['api', '-H', 'Accept: application/vnd.github.raw+json', apiPath],
      { maxBuffer: 20 * 1024 * 1024 },
    );
  } catch {
    const rawUrl = `https://raw.githubusercontent.com/${REPO}/main/${SOURCE_DIR}/${filename}`;
    const response = await fetch(rawUrl);
    if (!response.ok) {
      throw new Error(
        `Failed to fetch ${filename}: HTTP ${response.status} ${response.statusText}`,
      );
    }
    return Buffer.from(await response.arrayBuffer());
  }
}

async function encodeWebp(inputBuffer, isLanding) {
  const attempts = isLanding
    ? [
        { width: 1440, quality: 82, effort: 5 },
        { width: 1440, quality: 74, effort: 6 },
        { width: 1280, quality: 70, effort: 6 },
        { width: 1120, quality: 65, effort: 6 },
      ]
    : [{ width: 1440, quality: 82, effort: 5 }];

  let result = null;
  for (const opts of attempts) {
    result = await sharp(inputBuffer)
      .resize({ width: opts.width, withoutEnlargement: true })
      .webp({ quality: opts.quality, effort: opts.effort })
      .toBuffer({ resolveWithObject: true });

    if (!isLanding || result.data.length <= LANDING_MAX_BYTES) {
      break;
    }
  }
  return result;
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  const dimensionsByUrl = new Map();

  for (const filename of SCREENSHOTS) {
    const rawBuffer = await downloadScreenshot(filename);
    const { data, info } = await encodeWebp(
      rawBuffer,
      filename === LANDING_FILE,
    );
    const webpName = filename.replace(/\.png$/i, '.webp');
    const targetPath = path.join(OUTPUT_DIR, webpName);
    await writeFile(targetPath, data);

    const publicUrl = `/images/projects/kleentech/${webpName}`;
    dimensionsByUrl.set(publicUrl, {
      width: info.width,
      height: info.height,
    });

    console.log(
      `${webpName}: ${(rawBuffer.length / 1024).toFixed(1)} KB -> ${(data.length / 1024).toFixed(1)} KB (${info.width}x${info.height})`,
    );
  }

  const projectsRaw = await readFile(PROJECTS_JSON_PATH, 'utf8');
  const projects = JSON.parse(projectsRaw);

  let updatedCount = 0;
  for (const project of projects) {
    for (const step of project.walkthroughSteps ?? []) {
      for (const image of step.images ?? []) {
        const dims = dimensionsByUrl.get(image.url);
        if (dims) {
          image.width = dims.width;
          image.height = dims.height;
          updatedCount += 1;
        }
      }
    }
  }

  await writeFile(
    PROJECTS_JSON_PATH,
    `${JSON.stringify(projects, null, 2)}\n`,
    'utf8',
  );
  console.log(`Updated dimensions for ${updatedCount} image entries.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
