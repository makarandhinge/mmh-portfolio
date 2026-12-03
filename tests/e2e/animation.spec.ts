import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'no-preference' });

test('intro plays once and restores access to the homepage', async ({
  page,
}) => {
  await page.goto('/');
  const intro = page.locator('[data-intro]');
  await expect(intro).toBeVisible();
  await expect(intro.locator('button')).toHaveCount(0);
  await expect(intro).toHaveCount(0);
  await expect(page.locator('main')).toBeFocused();
  await expect(page.locator('html')).not.toHaveClass(/intro-lock/);
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Projects' })
    .click();
  await expect(page).toHaveURL(/#projects$/);
  await page.goto('/projects');
  await page.goto('/');
  await expect(intro).toBeHidden();
  await page.reload();
  await expect(intro).toBeHidden();
  expect(await page.evaluate(() => sessionStorage.getItem('mmh:intro'))).toBe(
    'seen',
  );
});

test('four pen drawings hand off ink before a three-second circular reveal', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.addInitScript(() => {
    type Observation = {
      greetings: { lang: string; word: string }[];
      bridgeFrames: number;
      partial: string[];
      complete: string[];
      iris: boolean;
      overlapping: boolean;
      duration: number;
    };
    const result: Observation = {
      greetings: [],
      bridgeFrames: 0,
      partial: [],
      complete: [],
      iris: false,
      overlapping: false,
      duration: 0,
    };
    let start: number | undefined;
    let wasBridging = false;
    const observe = (now: number) => {
      const overlay = document.querySelector<HTMLElement>('[data-intro]');
      if (start !== undefined && !overlay) {
        result.duration = now - start;
        Object.assign(window, { introObservation: result });
        return;
      }
      if (overlay && !overlay.hidden) {
        start ??= now;
        const active = Array.from(
          overlay.querySelectorAll<HTMLElement>('[data-intro-greeting]'),
        ).filter((greeting) => getComputedStyle(greeting).display !== 'none');
        result.overlapping ||= active.length > 1;
        const greeting = active[0];
        if (greeting) {
          const word =
            greeting.querySelector('svg')?.getAttribute('aria-label') ?? '';
          if (result.greetings.at(-1)?.lang !== greeting.lang) {
            result.greetings.push({ lang: greeting.lang, word });
          }
          const strokes = Array.from(greeting.querySelectorAll('path'));
          const offsets = strokes.map((path) =>
            Number.parseFloat(path.style.strokeDashoffset),
          );
          const isDrawing = offsets.some(
            (offset, index) =>
              offset > 0.01 &&
              offset < (strokes[index]?.getTotalLength() ?? 0) - 1,
          );
          if (isDrawing && !result.partial.includes(greeting.lang))
            result.partial.push(greeting.lang);
          if (
            offsets.every((offset) => Math.abs(offset) < 0.01) &&
            !result.complete.includes(greeting.lang)
          ) {
            result.complete.push(greeting.lang);
          }
        }
        const bridging = Array.from(
          overlay.querySelectorAll('[data-intro-bridge]'),
        ).some((bridge) => getComputedStyle(bridge).visibility === 'visible');
        if (bridging && !wasBridging) result.bridgeFrames++;
        wasBridging = bridging;

        const radius = Number.parseFloat(
          overlay.style.getPropertyValue('--intro-aperture'),
        );
        result.iris ||=
          radius > 1 &&
          radius < 100 &&
          getComputedStyle(overlay).maskImage.includes('radial-gradient');
      }
      requestAnimationFrame(observe);
    };
    requestAnimationFrame(observe);
  });

  await page.goto('/');
  await page.waitForFunction(() => Reflect.has(window, 'introObservation'));
  const observed = await page.evaluate(() =>
    Reflect.get(window, 'introObservation'),
  );
  expect(observed.greetings).toEqual([
    { lang: 'en', word: 'hello' },
    { lang: 'de', word: 'hallo' },
    { lang: 'mr', word: 'नमस्कार' },
    { lang: 'hi', word: 'नमस्ते' },
  ]);
  expect(observed.partial).toEqual(['en', 'de', 'mr', 'hi']);
  expect(observed.complete).toEqual(['en', 'de', 'mr', 'hi']);
  expect(observed.bridgeFrames).toBe(3);
  expect(observed.overlapping).toBe(false);
  expect(observed.iris).toBe(true);
  expect(observed.duration).toBeGreaterThan(2700);
  expect(observed.duration).toBeLessThan(3350);
  expect(errors).toEqual([]);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('the keyboard can leave the intro without a visible control', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('[data-intro]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-intro]')).toHaveCount(0);
  await expect(page.locator('main')).toBeFocused();
});

test('a failure while measuring the artwork leaves the homepage usable', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const measure = SVGPathElement.prototype.getTotalLength;
    SVGPathElement.prototype.getTotalLength = function () {
      if (this.closest('[data-intro]'))
        throw new Error('Simulated invalid intro artwork');
      return measure.call(this);
    };
  });
  await page.goto('/');
  await expect(page.locator('[data-intro]')).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveClass(/intro-lock/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('reduced motion, deep links, and script failures leave content available', async ({
  page,
}) => {
  for (const route of ['/projects/queue-relay', '/blog', '/resume']) {
    await page.goto(route);
    await expect(page.locator('[data-intro]')).toHaveCount(0);
  }
  expect(
    await page.evaluate(() => sessionStorage.getItem('mmh:intro')),
  ).toBeNull();
  await page.goto('/#projects');
  await expect(page.locator('[data-intro]')).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('[data-intro]')).toBeHidden();
  expect(
    await page.evaluate(() => sessionStorage.getItem('mmh:intro')),
  ).toBeNull();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.route(/\/_astro\/.*intro.*\.js/, (route) => route.abort());
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Projects' })
    .click();
  await expect(page).toHaveURL(/#projects$/);
});

test('core pages and mobile links work without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 800 },
  });
  const page = await context.newPage();
  try {
    await page.goto(baseURL ?? '');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByText('Menu', { exact: true }).click();
    await page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: 'Projects' })
      .click();
    await expect(page).toHaveURL(/#projects$/);
    await page.getByText('Menu', { exact: true }).click();
    await page.getByRole('link', { name: 'View All Projects' }).click();
    await expect(page.locator('.project-card')).toHaveCount(2);
  } finally {
    await context.close();
  }
});
