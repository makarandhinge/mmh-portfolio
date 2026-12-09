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
  const sections: [string, string][] = [
    ['About', 'about'],
    ['Skills', 'skills'],
    ['Experience', 'experience'],
    ['Projects', 'projects'],
    ['Blog', 'blog'],
    ['Contact', 'contact'],
  ];
  for (const [label, hash] of sections) {
    const link = nav.getByRole('link', { name: label, exact: true });
    await link.click();
    await expect(page).toHaveURL(new RegExp('#' + hash + '$'));
    await expect(link).toHaveAttribute('aria-current', 'location');
    const root = page.locator('html');
    if (hash === 'skills') {
      await expect(root).toHaveClass(/skills-scrollbar-active/);
    } else {
      await expect(root).not.toHaveClass(/skills-scrollbar-active/);
    }
    const scrollbarColor = await root.evaluate((element) => {
      const supported = CSS.supports('scrollbar-color: #A668FF auto');
      return {
        supported,
        color: getComputedStyle(element).scrollbarColor,
      };
    });
    if (scrollbarColor.supported) {
      expect(scrollbarColor.color).toBe(
        hash === 'skills' ? 'rgb(166, 104, 255) rgba(0, 0, 0, 0)' : 'auto',
      );
    }
    const heading = page.locator('#' + hash + '-title');
    await expect(heading).toBeFocused();
    expect((await heading.boundingBox())?.y).toBeGreaterThan(80);
  }
  await page.locator('#skills').evaluate((section) => section.scrollIntoView());
  await expect(nav.getByRole('link', { name: 'Skills' })).toHaveAttribute(
    'aria-current',
    'location',
  );
  await expect(page.locator('html')).toHaveClass(/skills-scrollbar-active/);
  await nav.getByRole('link', { name: 'Home', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('html')).not.toHaveClass(/skills-scrollbar-active/);
  await page.getByRole('link', { name: 'Resume', exact: true }).click();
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

test('only the Engineering Interests heading uses lavender text', async ({
  page,
}) => {
  await page.goto('/#about');
  await expect(page.locator('.focus-box h3')).toHaveCSS(
    'color',
    'rgb(166, 104, 255)',
  );
  await expect(page.locator('.focus-box li').first()).toHaveCSS(
    'color',
    'rgb(255, 242, 26)',
  );
});

test('projects are published selectively and missing optional links are hidden', async ({
  page,
  request,
}) => {
  await page.goto('/#projects');
  await expect(
    page.locator('#projects [data-project-slide]:not([data-project-clone])'),
  ).toHaveCount(2);
  await expect(
    page.locator('#projects [data-project-slide]:not([aria-hidden="true"])'),
  ).toHaveCount(1);
  await page.getByRole('link', { name: 'View All Projects' }).click();
  await expect(page.locator('.project-card')).toHaveCount(2);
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

test('featured project carousel wraps, paginates, and stays keyboard operable', async ({
  page,
}) => {
  await page.goto('/#projects');
  const carousel = page.getByRole('region', { name: 'Featured projects' });
  const previous = carousel.getByRole('button', { name: 'Previous project' });
  const next = carousel.getByRole('button', { name: 'Next project' });
  const slides = carousel.locator('[data-project-slide]');
  const activeSlide = () =>
    carousel.locator('[data-project-slide]:not([aria-hidden="true"])');

  await expect(slides).toHaveCount(4); // Two data slides plus the loop clones.
  await expect(activeSlide()).toHaveCount(1);
  await expect(activeSlide()).toContainText('Queue Relay');
  await expect(carousel.locator('[data-project-page]')).toHaveCount(2);
  await expect(carousel.locator('.project-repository-button')).toHaveCount(0);
  const cardBox = await activeSlide().locator('.project-card').boundingBox();
  expect(cardBox?.width).toBeLessThanOrEqual(1000);
  await expect(activeSlide().locator('.project-art')).toHaveCSS(
    'aspect-ratio',
    '2.5 / 1',
  );
  await expect(next).toHaveCSS('width', '64px');
  await expect(next.locator('svg')).toHaveCSS('width', '28px');
  await expect(next).toHaveCSS('background-color', 'rgb(23, 23, 23)');
  await expect(previous).toHaveCSS('color', 'rgb(255, 242, 26)');
  await next.hover();
  await expect(next).toHaveCSS('background-color', 'rgb(166, 104, 255)');
  await expect(next).toHaveCSS('color', 'rgb(23, 23, 23)');
  await page.mouse.move(0, 0);
  await expect(next).toHaveCSS('background-color', 'rgb(23, 23, 23)');

  await next.click();
  await expect(activeSlide()).toContainText('Ledger Lab');
  await expect(
    carousel.locator('[data-project-page][aria-current="true"]'),
  ).toHaveAttribute('aria-label', 'Show Ledger Lab');
  await next.click();
  await expect(activeSlide()).toContainText('Queue Relay');
  await previous.click();
  await expect(activeSlide()).toContainText('Ledger Lab');
  await carousel.getByRole('button', { name: 'Show Queue Relay' }).click();
  await expect(activeSlide()).toContainText('Queue Relay');

  await next.focus();
  await page.keyboard.press('ArrowRight');
  await expect(activeSlide()).toContainText('Ledger Lab');
  await previous.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(activeSlide()).toContainText('Queue Relay');

  await page.setViewportSize({ width: 375, height: 812 });
  const viewport = carousel.locator('[data-project-viewport]');
  await viewport.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    element.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        pointerId: 1,
        isPrimary: true,
        pointerType: 'touch',
        clientX: rect.right - 40,
        clientY: rect.top + rect.height / 2,
      }),
    );
    element.dispatchEvent(
      new PointerEvent('pointerup', {
        bubbles: true,
        pointerId: 1,
        isPrimary: true,
        pointerType: 'touch',
        clientX: rect.left + 40,
        clientY: rect.top + rect.height / 2,
      }),
    );
  });
  await expect(activeSlide()).toContainText('Ledger Lab');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});

test('Medium articles use live RSS metadata and safe external links', async ({
  page,
  request,
}) => {
  const response = await request.get('/api/medium.json');
  expect(response.ok()).toBeTruthy();
  const articles = (await response.json()) as {
    title: string;
    url: string;
    publishedAt: string | null;
    readingMinutes: number;
    tags: string[];
    category: string;
  }[];
  expect(articles.length).toBeGreaterThan(0);
  expect(articles[0]?.url).toMatch(/^https:\/\//);
  expect(articles[0]?.readingMinutes).toBeGreaterThan(0);
  const datedArticles = articles
    .map(({ publishedAt }) => publishedAt)
    .filter((date): date is string => date !== null);
  expect(datedArticles).toEqual(
    [...datedArticles].sort((a, b) => Date.parse(b) - Date.parse(a)),
  );

  await page.goto('/blog');
  const rows = page.locator('.article-list > li');
  await expect(rows).toHaveCount(articles.length);
  const first = rows.first();
  const title = first.locator('a.article-row');
  await expect(title).toHaveAttribute('href', articles[0]!.url);
  await expect(title).toHaveAttribute('target', '_blank');
  await expect(title).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(first.locator('.article-number')).toHaveText('01');
  await expect(first.locator('.article-metadata')).toContainText(
    articles[0]!.category,
  );
  await expect(first.locator('time')).toHaveText(
    /^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) \d{2}, \d{4}$/,
  );
  await expect(first.getByText(/\d+ MIN READ/)).toBeVisible();
  await expect(first.locator('.article-arrow')).toBeVisible();
  await expect(first.locator('.tags, .article-description')).toHaveCount(0);
  expect(
    await first.evaluate((row) => getComputedStyle(row).borderTopWidth),
  ).toBe('1px');
  expect(
    await rows
      .last()
      .evaluate((row) => getComputedStyle(row).borderBottomWidth),
  ).toBe('0px');

  await page.goto('/');
  const homeRows = page.locator('#blog .article-list > li');
  await expect(homeRows).toHaveCount(Math.min(articles.length, 3));
  await expect(page.locator('#blog .blog-all-link')).toHaveAttribute(
    'href',
    '/blog',
  );
  expect(
    await homeRows
      .last()
      .evaluate((row) => getComputedStyle(row).borderBottomWidth),
  ).toBe('0px');
  for (const [index, article] of articles.slice(0, 3).entries()) {
    await expect(homeRows.nth(index).locator('.article-number')).toHaveText(
      String(index + 1).padStart(2, '0'),
    );
    await expect(homeRows.nth(index).locator('a.article-row')).toHaveAttribute(
      'href',
      article.url,
    );
  }
  expect((await request.get('/blog/draft-article')).status()).toBe(404);
});

test('legacy article detail routes are no longer generated', async ({
  request,
}) => {
  for (const slug of [
    'idempotent-write-apis',
    'retry-budgets',
    'postgres-integration-tests',
  ]) {
    expect((await request.get('/blog/' + slug)).status()).toBe(404);
  }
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

test('contact copies the email and links to configured social profiles', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (value: string) =>
          Promise.resolve(sessionStorage.setItem('clipboard-test', value)),
      },
    });
  });
  await page.goto('/#contact');
  const contact = page.getByRole('region', { name: 'Say hello.' });
  await expect(
    contact.getByRole('link', { name: profile.email }),
  ).toHaveAttribute('href', 'mailto:' + profile.email);
  const copyButton = contact.getByRole('button', {
    name: 'Copy email address',
  });
  await expect(copyButton).not.toHaveAttribute('title');
  const headingCenter = await contact.locator('h2').evaluate((heading) => {
    const { left, width } = heading.getBoundingClientRect();
    return left + width / 2;
  });
  const pillCenter = await contact
    .locator('.contact-email-pill')
    .evaluate((pill) => {
      const { left, width } = pill.getBoundingClientRect();
      return left + width / 2;
    });
  expect(Math.abs(headingCenter - pillCenter)).toBeLessThan(1);
  await copyButton.hover();
  await expect(copyButton).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await copyButton.click();
  await expect(contact.getByRole('status')).toHaveText('Email address copied.');
  const animation = contact.locator('[data-liquid-svg]');
  const tick = contact.locator('[data-liquid-check]');
  await expect(animation).toBeVisible();
  await expect(tick).toHaveCSS('visibility', 'hidden');
  await expect(tick).toHaveCSS('visibility', 'visible', { timeout: 1300 });
  const separationGap = await animation
    .locator('[data-liquid-drop]')
    .evaluate((drop) => {
      const center = Number(drop.getAttribute('cx'));
      const radius = Number(drop.getAttribute('r'));
      const pillWidth = Number(
        drop
          .closest('svg')
          ?.querySelector('[data-liquid-pill]')
          ?.getAttribute('width'),
      );
      return center - radius - pillWidth;
    });
  expect(separationGap).toBeGreaterThanOrEqual(8);
  const pillCenterDuringAnimation = await contact
    .locator('.contact-email-pill')
    .evaluate((pill) => {
      const { left, width } = pill.getBoundingClientRect();
      return left + width / 2;
    });
  expect(Math.abs(headingCenter - pillCenterDuringAnimation)).toBeLessThan(1);
  expect(
    await page.evaluate(() => sessionStorage.getItem('clipboard-test')),
  ).toBe(profile.email);
  const socialProfiles: [string, string][] = [
    ['GitHub', 'https://github.com/makarandhinge'],
    ['LinkedIn', 'https://www.linkedin.com/in/makarandhinge/'],
  ];
  for (const [name, url] of socialProfiles) {
    const socialLink = contact.getByRole('link', { name });
    await expect(socialLink).toHaveAttribute('href', url);
    await expect(socialLink).toHaveAttribute('target', '_blank');
    await expect(socialLink).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(socialLink.locator('svg')).toHaveCount(1);
  }
  await expect(copyButton).toBeEnabled();
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('Denied'));
  });
  await copyButton.click();
  await expect(contact.getByRole('status')).toContainText('Could not copy');
});

test('contact copy skips the liquid animation for reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.resolve() },
    });
  });
  await page.goto('/#contact');
  const contact = page.getByRole('region', { name: 'Say hello.' });
  const copyButton = contact.getByRole('button', {
    name: 'Copy email address',
  });
  await copyButton.click();
  await expect(contact.getByRole('status')).toHaveText('Email address copied.');
  await expect(contact.locator('[data-liquid-svg]')).toBeHidden();
  await expect(copyButton).toBeEnabled();
});

test('all representative viewport widths keep the homepage, Medium blog and résumé within the viewport', async ({
  page,
}) => {
  for (const width of [320, 375, 390, 768, 1024, 1280, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 850 });
    for (const path of ['/', '/blog', '/resume']) {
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
