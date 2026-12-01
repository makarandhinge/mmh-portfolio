import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { profile } from '../../src/data/portfolio';

test('homepage links, keyboard skip and active sections', async ({
  page,
  browserName,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Backend Developer.',
  );
  const skipLink = page.getByRole('link', { name: 'Skip to content' });
  if (browserName === 'webkit' && process.platform === 'darwin') {
    // Safari's platform setting can exclude links from the Tab sequence.
    await skipLink.focus();
  } else {
    await page.keyboard.press('Tab');
  }
  await expect(skipLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  for (const [label, hash] of [
    ['About', 'about'],
    ['Skills', 'skills'],
    ['Experience', 'experience'],
    ['Projects', 'projects'],
    ['Blog', 'blog'],
    ['Contact', 'contact'],
  ]) {
    const link = nav.getByRole('link', { name: label, exact: true });
    await link.click();
    await expect(page).toHaveURL(new RegExp('#' + hash + '$'));
    await expect(link).toHaveAttribute('aria-current', 'location');
    const heading = page.locator('#' + hash + '-title');
    await expect(heading).toBeFocused();
    expect((await heading.boundingBox())?.y).toBeGreaterThan(80);
  }
  await page.locator('#skills').evaluate((section) => section.scrollIntoView());
  await expect(nav.getByRole('link', { name: 'Skills' })).toHaveAttribute(
    'aria-current',
    'location',
  );
  await nav.getByRole('link', { name: 'Home', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await nav.getByRole('link', { name: 'Résumé' }).click();
  await expect(page).toHaveURL(/\/resume$/);
});

test('mobile menu opens by keyboard, restores focus, and closes on selection', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const summary = page.getByText('Menu', { exact: true });
  await summary.focus();
  await page.keyboard.press('Enter');
  const projects = page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Projects' });
  await expect(projects).toBeVisible();
  await projects.focus();
  await page.keyboard.press('Escape');
  await expect(summary).toBeFocused();
  await expect(projects).toBeHidden();
  await summary.click();
  await projects.click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(projects).toBeHidden();
  await expect(
    page.getByRole('heading', { name: 'Projects', exact: true }),
  ).toBeFocused();
});

test('projects are published selectively and missing optional links are hidden', async ({
  page,
  request,
}) => {
  await page.goto('/#projects');
  await expect(page.locator('#projects .project-card')).toHaveCount(2);
  await page.getByRole('link', { name: 'View All Projects' }).click();
  await expect(page.locator('.project-card')).toHaveCount(3);
  await page.getByRole('link', { name: 'Queue Relay', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Queue Relay', level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Repository', exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('link', { name: 'Live demo', exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'About' })
    .click();
  await expect(page).toHaveURL(/\/#about$/);
  const missing = await request.get('/projects/draft-project');
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain('Page not found.');
});

test('articles include reading time, an accessible contents list, anchors and code copy', async ({
  page,
  request,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (value: string) =>
          Promise.resolve(sessionStorage.setItem('clipboard-test', value)),
      },
    });
  });
  await page.goto('/blog');
  await expect(page.locator('.article-list > li')).toHaveCount(3);
  await page
    .getByRole('link', { name: 'Designing Idempotent Write APIs' })
    .click();
  await expect(page.getByText(/min read/)).toBeVisible();
  await expect(page.getByText(/Updated/)).toBeVisible();
  await page
    .getByRole('navigation', { name: 'On this page' })
    .getByRole('link', { name: 'Store the outcome atomically' })
    .click();
  await expect(page).toHaveURL(/#store-the-outcome-atomically$/);
  await expect(
    page.getByRole('link', { name: 'Link to Store the outcome atomically' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Copy code block 1' }).click();
  await expect(page.getByRole('status')).toHaveText('Code copied.');
  expect(
    await page.evaluate(() => sessionStorage.getItem('clipboard-test')),
  ).toContain('CREATE TABLE');
  await page.getByRole('link', { name: 'Back to blog' }).click();
  await expect(page).toHaveURL(/\/blog$/);
  expect((await request.get('/blog/draft-article')).status()).toBe(404);
});

test('résumé offers a real PDF and applies print styles', async ({
  page,
  request,
}) => {
  await page.goto('/resume');
  await expect(
    page.getByRole('heading', { name: 'Professional Summary' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Selected Projects' }),
  ).toBeVisible();
  const pdf = await request.get('/resume.pdf');
  expect(pdf.ok()).toBeTruthy();
  expect(pdf.headers()['content-type']).toBe('application/pdf');
  expect(pdf.headers()['x-robots-tag']).toContain('noindex');
  const bytes = await pdf.body();
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
  expect(bytes.length).toBeGreaterThan(3000);
  const downloaded = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download PDF' }).click();
  expect((await downloaded).suggestedFilename()).toBe('resume.pdf');
  await page.evaluate(() => {
    window.print = () => (document.body.dataset.printCalled = 'true');
  });
  await page.getByRole('button', { name: 'Print Resume' }).click();
  await expect(page.locator('body')).toHaveAttribute(
    'data-print-called',
    'true',
  );
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.site-header')).toBeHidden();
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(255, 255, 255)',
  );
  await expect(page.locator('body')).toHaveCSS('color', 'rgb(0, 0, 0)');
});

test('contact copies the email and suppresses unconfigured socials', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (value: string) =>
          Promise.resolve(sessionStorage.setItem('clipboard-test', value)),
      },
    });
  });
  await page.goto('/#contact');
  const contact = page.getByRole('region', { name: 'Let’s Connect.' });
  await expect(
    contact.getByRole('link', { name: profile.email }),
  ).toHaveAttribute('href', 'mailto:' + profile.email);
  await contact.getByRole('button', { name: 'Copy email' }).click();
  await expect(contact.getByRole('status')).toHaveText('Email address copied.');
  expect(
    await page.evaluate(() => sessionStorage.getItem('clipboard-test')),
  ).toBe(profile.email);
  await expect(
    contact.getByRole('link', { name: /GitHub|LinkedIn/ }),
  ).toHaveCount(0);
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('Denied'));
  });
  await contact.getByRole('button', { name: 'Copy email' }).click();
  await expect(contact.getByRole('status')).toContainText('Could not copy');
});

test('all representative viewport widths keep the homepage, article and résumé within the viewport', async ({
  page,
}) => {
  for (const width of [320, 375, 390, 768, 1024, 1280, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 850 });
    for (const path of ['/', '/blog/idempotent-write-apis', '/resume']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const dimensions = await page.evaluate(async () => {
        await document.fonts.ready;
        return {
          width: document.documentElement.scrollWidth,
          viewport: innerWidth,
        };
      });
      expect(dimensions.width, path + ' at ' + width).toBeLessThanOrEqual(
        dimensions.viewport,
      );
    }
  }
});

test('static routes, linked resources, noindex and browser errors', async ({
  page,
  request,
  baseURL,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  const routes = [
    '/',
    '/projects',
    '/blog',
    '/resume',
    '/privacy',
    '/404.html',
    '/projects/queue-relay',
    '/projects/ledger-lab',
    '/projects/telemetry-bridge',
    '/blog/idempotent-write-apis',
    '/blog/retry-budgets',
    '/blog/postgres-integration-tests',
  ];
  const links = new Set<string>();
  const titles = new Set<string>();
  for (const path of routes) {
    expect((await page.goto(path))?.ok()).toBeTruthy();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow',
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://example.com' + path,
    );
    titles.add(await page.title());
    const invalidFragments = await page
      .locator('a[href^="#"]')
      .evaluateAll((anchors) =>
        anchors
          .map((anchor) => anchor.getAttribute('href')?.slice(1))
          .filter((id) => id && !document.getElementById(id)),
      );
    expect(invalidFragments).toEqual([]);
    for (const url of await page
      .locator(
        'a[href], img[src], link[rel="stylesheet"], link[rel="icon"], link[rel="apple-touch-icon"]',
      )
      .evaluateAll((nodes) =>
        nodes.map((node) =>
          node instanceof HTMLImageElement
            ? node.src
            : (node as HTMLAnchorElement).href,
        ),
      ))
      if (url.startsWith(baseURL + '/')) links.add(url.split('#')[0] ?? url);
  }
  expect(titles.size).toBe(routes.length);
  for (const url of links)
    expect((await request.get(url)).ok(), url).toBeTruthy();
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('<urlset');
  expect(sitemap).not.toContain('<loc>');
  expect(await (await request.get('/robots.txt')).text()).toContain('Allow: /');
  expect(errors).toEqual([]);
});

test('axe WCAG AA checks on core pages', async ({ page }) => {
  for (const path of [
    '/',
    '/projects',
    '/projects/queue-relay',
    '/blog',
    '/blog/idempotent-write-apis',
    '/resume',
    '/privacy',
    '/404.html',
  ]) {
    await page.goto(path);
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      result.violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map(({ target }) => target),
      })),
      path,
    ).toEqual([]);
  }
});
