import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const TARGET_URL = 'https://kleentechcapstone.vercel.app/';
const TEMP_DIR = '/tmp/kleentech-rec';
const OUTPUT_DIR = path.resolve('public/videos');
const MP4_OUT = path.join(OUTPUT_DIR, 'kleentech-walkthrough.mp4');
const WEBM_OUT = path.join(OUTPUT_DIR, 'kleentech-walkthrough.webm');

async function smoothScrollTo(page, selector, offsetY = 0) {
  await page.evaluate(
    ({ sel, offset }) => {
      const target = document.querySelector(sel);
      if (!target) return;
      const top = Math.max(
        0,
        target.getBoundingClientRect().top + window.scrollY + offset,
      );
      window.scrollTo({ top, behavior: 'smooth' });
    },
    { sel: selector, offset: offsetY },
  );
}

async function run() {
  fs.rmSync(TEMP_DIR, { recursive: true, force: true });
  fs.mkdirSync(TEMP_DIR, { recursive: true });
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: TEMP_DIR,
      size: { width: 1280, height: 720 },
    },
  });

  const page = await context.newPage();
  const recordStart = Date.now();
  let readyOffsetSec = 0;

  try {
    await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 35000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      const imgs = [...document.querySelectorAll('img')];
      await Promise.all(
        imgs.slice(0, 4).map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((resolve) => {
                img.addEventListener('load', resolve, { once: true });
                img.addEventListener('error', resolve, { once: true });
              }),
        ),
      );
    });
    await page.waitForTimeout(600);

    readyOffsetSec = Math.max(0, (Date.now() - recordStart) / 1000);
    await page.waitForTimeout(1800);

    await smoothScrollTo(page, '#services', -24);
    await page.waitForTimeout(1600);

    const ppfBtn = page
      .getByRole('button', { name: /Service 04|PPF/i })
      .first();
    if (await ppfBtn.isVisible().catch(() => false)) {
      await ppfBtn.click();
      await page.waitForTimeout(1600);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    }

    await smoothScrollTo(page, '#memberships', -24);
    await page.waitForTimeout(1600);

    await smoothScrollTo(page, '#branches', -24);
    await page.waitForTimeout(1500);

    const bookLink = page.locator('a[href="/customer/book"]').first();
    if (await bookLink.isVisible().catch(() => false)) {
      await bookLink.click();
    } else {
      await page.goto(`${TARGET_URL}customer/book`, {
        waitUntil: 'networkidle',
      });
    }
    await page.waitForURL('**/customer/book', { timeout: 20000 });
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1600);

    const mainBranch = page.getByText(/KLEENTECH - MAIN OFFICE/i).first();
    if (await mainBranch.isVisible().catch(() => false)) {
      await mainBranch.click();
      await page.waitForTimeout(1800);
    }
  } finally {
    const video = page.video();
    await context.close();
    await browser.close();

    if (!video) {
      throw new Error('Playwright did not produce a video handle.');
    }
    const rawPath = await video.path();
    const trimStart = readyOffsetSec.toFixed(2);
    console.log(`Raw recording: ${rawPath} (trim start: ${trimStart}s)`);

    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-ss',
        trimStart,
        '-i',
        rawPath,
        '-t',
        '15',
        '-vf',
        'scale=1280:720:flags=lanczos',
        '-c:v',
        'libx264',
        '-profile:v',
        'main',
        '-level',
        '4.0',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        '-crf',
        '26',
        '-an',
        MP4_OUT,
      ],
      { stdio: 'inherit' },
    );

    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-ss',
        trimStart,
        '-i',
        rawPath,
        '-t',
        '15',
        '-vf',
        'scale=1280:720:flags=lanczos',
        '-c:v',
        'libvpx-vp9',
        '-crf',
        '34',
        '-b:v',
        '0',
        '-an',
        WEBM_OUT,
      ],
      { stdio: 'inherit' },
    );

    const mp4Size = (fs.statSync(MP4_OUT).size / 1024 / 1024).toFixed(2);
    const webmSize = (fs.statSync(WEBM_OUT).size / 1024 / 1024).toFixed(2);
    console.log(`Encoded MP4: ${mp4Size} MB | WebM: ${webmSize} MB`);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
