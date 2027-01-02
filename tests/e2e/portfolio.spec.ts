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
      const locationUrl = msg.location().url ?? '';
      if (!isDevToolbarNoise(text) && !isDevToolbarNoise(locationUrl)) {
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

test('home page shows clean hero, 2 LIVE radar, About Me, compact Projects table, 4-col Skills table, and Search', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'networkidle' });

  const bodyText = await page.evaluate(() => document.body.innerText);
  const lower = bodyText.toLowerCase();
  for (const forbidden of [
    '0929',
    '0922',
    'lipata',
    'minglanilla',
    'data structures',
    'builder behind the code',
  ]) {
    expect(lower).not.toContain(forbidden);
  }
  expect(bodyText).not.toContain('⌘K');

  const hero = page.locator('main > section').first();
  await expect(hero.getByText('CEBU, PH · UTC+8')).toBeVisible();
  await expect(
    hero.getByRole('heading', { name: /Donald Obeso/i }),
  ).toBeVisible();
  await expect(
    hero.getByText(/websites and custom business systems/i),
  ).toBeVisible();
  await expect(hero.getByText(/entry-level roles/i)).toBeVisible();
  await expect(hero.locator('a', { hasText: /^GitHub/i })).toHaveCount(0);
  await expect(hero.locator('a', { hasText: /^Email/i })).toHaveCount(0);

  await expect(page.getByText('Cebu City, Philippines')).toBeVisible();
  await expect(page.getByText('10.3157° N, 123.8854° E')).toBeVisible();
  await expect(page.getByText('2 LIVE')).toBeVisible();
  await expect(
    page.locator('[aria-label="Current local time in Cebu"]'),
  ).toHaveText(/\b\d{2}:\d{2}:\d{2}\b/);

  const aboutSection = page.locator('#about');
  await expect(
    aboutSection.getByRole('heading', { name: 'About Me' }),
  ).toBeVisible();
  await expect(aboutSection.getByText(/IT-related field/i)).toBeVisible();
  await expect(aboutSection.getByText(/virtual assistant/i)).toBeVisible();
  await expect(aboutSection.getByText('2023 — 2027')).toBeVisible();
  await expect(
    aboutSection.getByText('Enterprise Resource Planning (ERP)'),
  ).toBeVisible();
  await expect(
    aboutSection.getByText('5 User Roles', { exact: true }),
  ).toBeVisible();

  const helpServices = aboutSection.locator('[data-help-services]');
  await expect(
    helpServices.getByRole('heading', { name: 'How I Can Help' }),
  ).toBeVisible();
  await expect(helpServices.locator('article')).toHaveCount(3);

  const workSection = page.locator('#work');
  await expect(
    workSection.locator('[data-project-row="kleentech"]'),
  ).toBeVisible();
  await expect(
    workSection.locator('[data-project-row="ignition-kit"]'),
  ).toBeVisible();
  await expect(
    workSection.locator('[data-project-row="studysync"]'),
  ).toBeVisible();
  await expect(
    workSection.locator('[data-project-row="pet-adoption-system-vb-net"]'),
  ).toBeVisible();
  await expect(
    workSection.locator('[data-project-row="kleentech"]').getByText('LIVE'),
  ).toBeVisible();

  const kleentechThumb = workSection
    .locator('[data-project-row="kleentech"] img')
    .first();
  await expect(kleentechThumb).toBeVisible();
  const thumbLoaded = await kleentechThumb.evaluate(
    (img) =>
      (img as HTMLImageElement).complete &&
      (img as HTMLImageElement).naturalWidth > 0,
  );
  expect(thumbLoaded).toBe(true);

  const skillsSection = page.locator('#skills');
  await expect(
    skillsSection.getByRole('heading', { name: 'Skills' }),
  ).toBeVisible();
  for (const skill of [
    'TypeScript',
    'Google Workspace',
    'Microsoft Office',
    'Sanity CMS',
    'Vercel',
  ]) {
    await expect(skillsSection.getByText(skill, { exact: true })).toBeVisible();
  }

  const footer = page.locator('#contact');
  await expect(
    footer.getByRole('heading', { name: 'Contact me.' }),
  ).toBeVisible();
  await expect(footer.getByText(/Email me:/i)).toBeVisible();
  await expect(
    footer.locator('a[href="mailto:donaldobeso15@gmail.com"]').first(),
  ).toBeVisible();
  await expect(footer.getByRole('link', { name: /GitHub/i })).toBeVisible();
  await expect(footer.locator('[data-copy-email]')).toHaveCount(0);
  await expect(footer.getByText('CEBU, PH · UTC+8')).toHaveCount(0);

  const contactNavLink = page.locator(
    '[data-floating-nav] a[href="/#contact"]',
  );
  const skillsNavLink = page.locator('[data-floating-nav] a[href="/#skills"]');
  await page.evaluate(() =>
    window.scrollTo({ top: document.documentElement.scrollHeight }),
  );
  await page.waitForTimeout(250);
  await expect(contactNavLink).toHaveAttribute('aria-current', 'location');
  await expect(skillsNavLink).not.toHaveAttribute('aria-current', 'location');

  await page.evaluate(() => window.scrollTo({ top: 0 }));
  await page.waitForTimeout(150);

  await contactNavLink.click();
  await expect(contactNavLink).toHaveAttribute('aria-current', 'location');
  await expect(skillsNavLink).not.toHaveAttribute('aria-current', 'location');

  await page.evaluate(() => window.scrollTo({ top: 0 }));
  await page.waitForTimeout(150);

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
}, testInfo) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  const darkBg = await page.evaluate(
    () => window.getComputedStyle(document.body).backgroundColor,
  );
  expect(darkBg).toBe('rgb(7, 11, 10)');

  const darkGlowState = await page.evaluate(() => {
    const ambient = document.querySelector('.ambient-glow-layer');
    const cursor = document.querySelector('[data-cursor-glow]');
    const mainEl = document.getElementById('main-content');
    const aStyle = ambient ? window.getComputedStyle(ambient) : null;
    const cStyle = cursor ? window.getComputedStyle(cursor) : null;
    const mStyle = mainEl ? window.getComputedStyle(mainEl) : null;
    return {
      ambientZ: aStyle?.zIndex,
      cursorZ: cStyle?.zIndex,
      mainZ: mStyle?.zIndex,
      ambientPE: aStyle?.pointerEvents,
      cursorPE: cStyle?.pointerEvents,
    };
  });
  expect(darkGlowState).toEqual({
    ambientZ: '2',
    cursorZ: '2',
    mainZ: '1',
    ambientPE: 'none',
    cursorPE: 'none',
  });

  const isDesktop = testInfo.project.name === 'desktop';
  if (isDesktop) {
    await page.mouse.move(420, 340);
    await page.waitForTimeout(80);
    const cursorAfterDarkMove = await page.evaluate(() => {
      const el = document.querySelector('[data-cursor-glow]');
      return el instanceof HTMLElement
        ? {
            x: el.style.getPropertyValue('--cursor-x'),
            y: el.style.getPropertyValue('--cursor-y'),
          }
        : null;
    });
    expect(cursorAfterDarkMove).toEqual({ x: '420px', y: '340px' });
  }

  const toggle = page.locator('[data-theme-toggle]');
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');

  if (isDesktop) {
    await page.mouse.move(540, 260);
    await page.waitForTimeout(80);
  }
  const lightStyles = await page.evaluate(() => {
    const bodyBg = window.getComputedStyle(document.body).backgroundColor;
    const nav = document.querySelector('[data-floating-nav]');
    const navBg = nav ? window.getComputedStyle(nav).backgroundColor : '';
    const glow = document.querySelector('[data-cursor-glow]');
    const glowToken = window
      .getComputedStyle(document.documentElement)
      .getPropertyValue('--theme-cursor-glow')
      .trim();
    return {
      bodyBg,
      navBg,
      glowToken,
      cursorX:
        glow instanceof HTMLElement
          ? glow.style.getPropertyValue('--cursor-x')
          : undefined,
      cursorY:
        glow instanceof HTMLElement
          ? glow.style.getPropertyValue('--cursor-y')
          : undefined,
    };
  });
  expect(lightStyles.bodyBg).toBe('rgb(238, 243, 240)');
  expect(lightStyles.navBg).not.toBe(lightStyles.bodyBg);
  expect(lightStyles.glowToken).not.toBe('');
  if (isDesktop) {
    expect(lightStyles.cursorX).toBe('540px');
    expect(lightStyles.cursorY).toBe('260px');
  }

  await assertNoOverflowOrClippedFrames(page, '/ (light)');

  await page.locator('#work a[href="/projects"]').click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  if (isDesktop) {
    const persistedCursor = await page.evaluate(() => {
      const glow = document.querySelector('[data-cursor-glow]');
      return glow instanceof HTMLElement
        ? {
            x: glow.style.getPropertyValue('--cursor-x'),
            y: glow.style.getPropertyValue('--cursor-y'),
          }
        : null;
    });
    expect(persistedCursor?.x).toMatch(/^\d+(\.\d+)?px$/);
    expect(persistedCursor?.y).toMatch(/^\d+(\.\d+)?px$/);
  }

  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.locator('[data-theme-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('KleenTech loads guest video + all 10 WebP images and supports keyboard navigation', async ({
  page,
  request,
}) => {
  const mp4Res = await request.get('/videos/kleentech-walkthrough.mp4');
  expect(mp4Res.status()).toBe(200);
  expect((await mp4Res.body()).byteLength).toBeGreaterThan(50_000);

  await page.goto('/projects/kleentech', { waitUntil: 'networkidle' });
  await expect(
    page.getByText('Public Showcase · Core Source Private'),
  ).toHaveCount(0);
  await expect(page.getByText('Updated 2026-11-15')).toHaveCount(0);
  await expect(page.getByText('2026-11-15', { exact: true })).toBeVisible();
  await expect(
    page.locator('a[href="https://kleentechcapstone.vercel.app/"]'),
  ).toHaveCount(2);
  const videoHostLink = page.locator(
    'section[aria-label*="live walkthrough video"] a[href="https://kleentechcapstone.vercel.app/"]',
  );
  await expect(videoHostLink).toBeVisible();
  await expect(videoHostLink).toHaveText('kleentechcapstone.vercel.app');
  const videoLinkUnderline = await videoHostLink.evaluate(
    (el) => window.getComputedStyle(el).textDecorationLine,
  );
  expect(videoLinkUnderline).toContain('underline');
  await expect(
    page.locator('a[href*="Kleentech-Auto-Detailing-Multi-Branch-Operations"]'),
  ).toHaveCount(1);
  await expect(
    page.locator('video source[src="/videos/kleentech-walkthrough.mp4"]'),
  ).toHaveCount(1);
  expect(
    await page.locator('[data-tech-badge] svg').count(),
  ).toBeGreaterThanOrEqual(6);
  const kleentechText = await page.evaluate(() => document.body.innerText);
  for (const internalDetail of [
    '29 tables',
    'audit_logs',
    'SECURITY DEFINER',
    'IP allowlisting',
    '5-attempt',
  ]) {
    expect(kleentechText).not.toContain(internalDetail);
  }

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

test('ignition-kit explorer switches profiles and StudySync stays compact without video or null text', async ({
  page,
}) => {
  await page.goto('/projects/ignition-kit', { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: '04 Security' }).click();
  await expect(page.getByText('securing-applications').first()).toBeVisible();

  await page.goto('/projects/studysync', { waitUntil: 'networkidle' });
  await expect(page.getByRole('tab')).toHaveCount(0);
  await expect(page.locator('video')).toHaveCount(0);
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

test('/studio disables indexing and public caching', async ({ request }) => {
  const response = await request.get('/studio');
  expect(response.status()).toBe(200);
  expect(response.headers()['x-robots-tag']).toBe('noindex, nofollow');
  expect(response.headers()['cache-control']).toBe('private, no-store');
});

test('public routes exclude Sanity Studio JS bundles', async ({ request }) => {
  for (const route of PUBLIC_ROUTES) {
    const response = await request.get(route);
    expect(response.status(), `${route} status`).toBe(200);
    const html = await response.text();
    const lower = html.toLowerCase();
    expect(lower, `${route} studio bundle ref`).not.toContain('structuretool');
    expect(lower, `${route} studio chunk ref`).not.toContain('sanity-studio');
    expect(html, `${route} /studio script src`).not.toMatch(
      /<script[^>]+src=["'][^"']*\/studio\//i,
    );
  }
});

test('prefers-reduced-motion keeps scroll-reveal blocks visible immediately', async ({
  browser,
}) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/', { waitUntil: 'networkidle' });

  const hiddenCount = await page.evaluate(() => {
    const nodes = document.querySelectorAll('[data-reveal]');
    let hidden = 0;
    for (const node of nodes) {
      if (window.getComputedStyle(node).opacity !== '1') {
        hidden += 1;
      }
    }
    return { total: nodes.length, hidden };
  });

  expect(hiddenCount.total).toBeGreaterThan(0);
  expect(hiddenCount.hidden).toBe(0);
  await context.close();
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
