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
      '[data-floating-nav], .beam-wrap, .atelier-panel, .media-bezel',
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

test('home page shows radar, complete about/education timeline, inline work switcher, skills ledger, and Search nav', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'networkidle' });

  const bodyText = await page.evaluate(() => document.body.innerText);
  const lower = bodyText.toLowerCase();
  for (const forbidden of [
    'sanity',
    'groq',
    '0929',
    '0922',
    'lipata',
    'minglanilla',
  ]) {
    expect(lower).not.toContain(forbidden);
  }
  expect(bodyText).not.toContain('⌘K');

  await expect(page.getByText('Cebu City, Philippines')).toBeVisible();
  await expect(page.getByText('10.3157° N, 123.8854° E')).toBeVisible();
  await expect(
    page.locator('[aria-label="Current local time in Cebu"]'),
  ).toHaveText(/\b\d{2}:\d{2}:\d{2}\b/);

  const aboutSection = page.locator('#about');
  await expect(aboutSection).toBeVisible();
  await expect(
    aboutSection.getByText(/Cebu Technological University/i).first(),
  ).toBeVisible();
  await expect(
    aboutSection.getByText(/KleenTech Auto Detailing/i).first(),
  ).toBeVisible();

  const skillsSection = page.locator('#skills');
  await expect(skillsSection).toBeVisible();
  await expect(
    skillsSection.locator('a[href="/projects/kleentech"]').first(),
  ).toBeVisible();
  await expect(
    skillsSection.locator('a[href="/projects/studysync"]').first(),
  ).toBeVisible();

  await expect(
    page.locator('#contact [data-copy-email="donaldobeso15@gmail.com"]'),
  ).toBeVisible();

  const workSection = page.locator('#work');
  await expect(workSection).toBeVisible();
  await workSection
    .getByRole('button', { name: /Receptionist/i })
    .waitFor({ state: 'visible' });

  const homeImages = await page.evaluate(() =>
    [
      ...document.querySelectorAll('img[src*="/images/projects/kleentech/"]'),
    ].map((img) => {
      const el = img as HTMLImageElement;
      return {
        src: el.getAttribute('src'),
        complete: el.complete,
        width: el.naturalWidth,
      };
    }),
  );
  expect(homeImages.length).toBe(5);
  for (const img of homeImages) {
    expect(img.complete && img.width > 0, `home image loaded: ${img.src}`).toBe(
      true,
    );
  }

  await workSection.getByRole('button', { name: /Receptionist/i }).click();
  await expect(
    workSection.locator('a[href="/projects/kleentech"] img').first(),
  ).toHaveAttribute('src', /receptionist/);

  await workSection.getByRole('tab', { name: /ignition-kit/i }).click();
  await expect(workSection.getByText('01 Core').first()).toBeVisible();
  await expect(workSection.getByText(/init-project\.js/).first()).toBeVisible();

  await page.keyboard.press('Tab');
  const hasFocusOutline = await page.evaluate(() => {
    const active = document.activeElement;
    if (!active) return false;
    return active.matches(':focus-visible');
  });
  expect(hasFocusOutline).toBe(true);

  await page.locator('[data-open-search]').first().click();
  const dialog = page.locator('[role="dialog"]');
  await expect(dialog).toBeVisible();
  const input = dialog.locator('input[type="search"]');
  await input.fill('kleen');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/projects\/kleentech$/);
});

test('dark and light theme toggle restores Option A dark, elevates light floating pill, and persists', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  const darkBg = await page.evaluate(
    () => window.getComputedStyle(document.body).backgroundColor,
  );
  expect(darkBg).toBe('rgb(7, 11, 10)');

  const toggle = page.locator('[data-theme-toggle]');
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');

  const lightStyles = await page.evaluate(() => {
    const bodyBg = window.getComputedStyle(document.body).backgroundColor;
    const nav = document.querySelector('[data-floating-nav]');
    const navBg = nav ? window.getComputedStyle(nav).backgroundColor : '';
    return { bodyBg, navBg };
  });
  expect(lightStyles.bodyBg).toBe('rgb(238, 243, 240)');
  expect(lightStyles.navBg).not.toBe(lightStyles.bodyBg);

  await assertNoOverflowOrClippedFrames(page, '/ (light)');

  await page.locator('nav[aria-label="Primary"] a[href="/projects"]').click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.locator('[data-theme-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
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

for (const theme of ['dark', 'light'] as const) {
  test(`zero critical or serious axe violations in ${theme} mode`, async ({
    page,
  }) => {
    for (const route of AXE_ROUTES) {
      await page.goto(route, { waitUntil: 'networkidle' });
      const current = await page.locator('html').getAttribute('data-theme');
      if (current !== theme) {
        await page.locator('[data-theme-toggle]').click();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      }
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
        `axe violations on ${route} (${theme})`,
      ).toEqual([]);
    }
  });
}
