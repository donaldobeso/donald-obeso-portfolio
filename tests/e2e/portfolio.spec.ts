import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const PUBLIC_ROUTES = [
  '/',
  '/projects',
  '/projects/kleentech',
  '/projects/ignition-kit',
  '/projects/studysync',
  '/projects/pet-adoption-system-vb-net',
] as const;

const AXE_ROUTES = [
  '/',
  '/projects',
  '/projects/kleentech',
  '/projects/ignition-kit',
] as const;

function isDevToolbarNoise(urlOrText: string): boolean {
  return urlOrText.includes('astro/runtime/client/dev-toolbar');
}

function attachErrorListeners(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failedRequests: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (!isDevToolbarNoise(text)) {
        consoleErrors.push(text);
      }
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });
  page.on('response', (res) => {
    const url = res.url();
    if (
      url.startsWith('http://127.0.0.1:4321') &&
      res.status() >= 400 &&
      !url.includes('/projects/does-not-exist') &&
      !isDevToolbarNoise(url)
    ) {
      failedRequests.push(`${res.status()} ${url}`);
    }
  });

  return { consoleErrors, pageErrors, failedRequests };
}

async function assertNoOverflowOrClippedFrames(page: Page, route: string) {
  const metrics = await page.evaluate(() => {
    const docOverflow =
      document.documentElement.scrollWidth > window.innerWidth + 1;
    const issues: string[] = [];

    if (docOverflow) {
      issues.push(
        `document scrollWidth ${document.documentElement.scrollWidth} > innerWidth ${window.innerWidth}`,
      );
    }

    const frames = document.querySelectorAll(
      '.blueprint-frame, .drafting-ledger, .drafting-card',
    );
    for (const frame of frames) {
      const frameRect = frame.getBoundingClientRect();
      if (frameRect.right > window.innerWidth + 2) {
        issues.push(
          `frame exceeds viewport right: ${frameRect.right.toFixed(1)} > ${window.innerWidth}`,
        );
      }
      const children = frame.querySelectorAll('*');
      for (const child of children) {
        if (child.closest('pre, .overflow-x-auto')) continue;
        const rect = child.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        const style = window.getComputedStyle(child);
        if (style.position === 'absolute' || style.pointerEvents === 'none') {
          continue;
        }
        if (rect.right > frameRect.right + 2) {
          issues.push(
            `${child.tagName.toLowerCase()} "${(child.textContent ?? '').trim().slice(0, 40)}" overflows frame right (${rect.right.toFixed(1)} > ${frameRect.right.toFixed(1)})`,
          );
        }
      }
    }

    return issues;
  });

  expect(metrics, `Overflow/clipping issues on ${route}`).toEqual([]);
}

test('all public routes render without overflow, frame clipping, or runtime errors', async ({
  page,
}) => {
  const errors = attachErrorListeners(page);

  for (const route of PUBLIC_ROUTES) {
    const response = await page.goto(route, { waitUntil: 'networkidle' });
    expect(response?.status(), `${route} status`).toBe(200);
    await assertNoOverflowOrClippedFrames(page, route);
  }

  expect(errors.consoleErrors, 'console errors').toEqual([]);
  expect(errors.pageErrors, 'page errors').toEqual([]);
  expect(errors.failedRequests, 'failed local requests').toEqual([]);
});

test('home page shows dark workbench, KleenTech image preview, proven skills, and Search nav', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'networkidle' });

  const bodyText = await page.evaluate(() => document.body.innerText);
  expect(bodyText.toLowerCase()).not.toContain('sanity');
  expect(bodyText.toLowerCase()).not.toContain('groq');
  expect(bodyText).not.toContain('Full-Stack Delivery Pipeline');

  const skillsSection = page.locator('#skills');
  await expect(skillsSection).toBeVisible();
  await expect(
    skillsSection.locator('a[href="/projects/kleentech"]').first(),
  ).toBeVisible();
  await expect(
    skillsSection.locator('a[href="/projects/studysync"]').first(),
  ).toBeVisible();

  const homeImages = await page.evaluate(() =>
    [
      ...document.querySelectorAll('img[src*="/images/projects/kleentech/"]'),
    ].map((img) => {
      const el = img as HTMLImageElement;
      return { src: el.src, complete: el.complete, width: el.naturalWidth };
    }),
  );
  expect(homeImages.length).toBe(4);
  for (const img of homeImages) {
    expect(img.complete && img.width > 0, `home image loaded: ${img.src}`).toBe(
      true,
    );
  }

  await page.keyboard.press('Tab');
  const hasFocusOutline = await page.evaluate(() => {
    const active = document.activeElement;
    if (!active) return false;
    return active.matches(':focus-visible');
  });
  expect(hasFocusOutline).toBe(true);

  await page.locator('[data-open-search]').click();
  const dialog = page.locator('[role="dialog"]');
  await expect(dialog).toBeVisible();
  const input = dialog.locator('input[type="search"]');
  await input.fill('kleen');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/projects\/kleentech$/);
});

test('KleenTech walkthrough loads all 10 WebP images and supports keyboard navigation', async ({
  page,
}) => {
  await page.goto('/projects/kleentech', { waitUntil: 'networkidle' });
  await expect(
    page.getByText('Public Showcase · Core Source Private').first(),
  ).toBeVisible();

  const images = await page.evaluate(() =>
    [
      ...document.querySelectorAll('img[src*="/images/projects/kleentech/"]'),
    ].map((img) => {
      const el = img as HTMLImageElement;
      return {
        src: el.getAttribute('src'),
        complete: el.complete,
        naturalWidth: el.naturalWidth,
      };
    }),
  );
  const uniqueUrls = new Set(images.map((img) => img.src));
  expect(uniqueUrls.size).toBe(10);
  for (const img of images) {
    expect(
      img.complete && img.naturalWidth > 0,
      `image loaded: ${img.src}`,
    ).toBe(true);
  }

  await page
    .locator('button[role="tab"]')
    .first()
    .waitFor({ state: 'visible' });
  await page.keyboard.press('ArrowRight');
  await expect(
    page.getByRole('tab', { name: '02 Receptionist & POS' }),
  ).toHaveAttribute('aria-selected', 'true');

  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/projects$/);
});

test('ignition-kit explorer switches profiles and StudySync stays compact without null text', async ({
  page,
}) => {
  await page.goto('/projects/ignition-kit', { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: '04 Security' }).click();
  await expect(page.getByText('securing-applications').first()).toBeVisible();

  await page.goto('/projects/studysync', { waitUntil: 'networkidle' });
  await expect(page.getByRole('tab')).toHaveCount(0);
  const bodyText = await page.evaluate(() => document.body.innerText);
  expect(bodyText).not.toMatch(/\bnull\b/i);
});

test('missing slug returns HTTP 404 without public caching', async ({
  request,
}) => {
  const response = await request.get('/projects/does-not-exist');
  expect(response.status()).toBe(404);
  const cacheControl = response.headers()['cache-control'] ?? '';
  expect(cacheControl.toLowerCase()).not.toContain('public');
});

test('zero critical or serious axe violations on key routes', async ({
  page,
}) => {
  for (const route of AXE_ROUTES) {
    await page.goto(route, { waitUntil: 'networkidle' });
    const results = await new AxeBuilder({ page })
      .disableRules(['region'])
      .analyze();
    const blocking = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    expect(
      blocking.map(
        (v) =>
          `${v.id} (${v.impact}): ${v.help} [${v.nodes.map((n) => n.target.join(' ')).join('; ')}]`,
      ),
      `axe violations on ${route}`,
    ).toEqual([]);
  }
});
