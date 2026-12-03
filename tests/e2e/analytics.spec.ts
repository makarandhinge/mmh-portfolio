import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const analyticsOrigin = 'http://127.0.0.1:4382';

test('local, preview, wrong-origin and missing-ID builds omit analytics', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  for (const port of [4383, 4384, 4385, 4386]) {
    await page.goto(`http://127.0.0.1:${port}/`);
    await expect(page.locator('[data-analytics-id]')).toHaveCount(0);
  }
  expect(
    requests.some((url) => url.includes('googletagmanager.com')),
  ).toBeFalsy();
});

test('opt-in analytics records one view per document and honors withdrawal', async ({
  page,
}) => {
  let tagRequests = 0;
  await page.route('https://www.googletagmanager.com/gtag/js?**', (route) => {
    tagRequests++;
    return route.fulfill({
      contentType: 'application/javascript',
      body: 'window.testTagLoaded = true;',
    });
  });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  const records = () =>
    page.evaluate(() => {
      const tagWindow = window as Window & { dataLayer?: ArrayLike<unknown>[] };
      return tagWindow.dataLayer?.map((record) => Array.from(record)) ?? [];
    });
  const events = async () =>
    (await records()).filter(([type]) => type === 'event');
  await page.goto(analyticsOrigin + '/?debug=private#about');
  await expect(
    page.getByRole('complementary', { name: 'Analytics choice' }),
  ).toBeVisible();
  expect(tagRequests).toBe(0);
  await page.getByRole('button', { name: 'Allow analytics' }).click();
  await expect
    .poll(async () => (await events()).map((entry) => entry[1]))
    .toEqual(['page_view']);
  expect(JSON.stringify(await records())).not.toContain('debug=private');
  await page.getByRole('button', { name: 'Next project' }).click();
  await page.getByRole('button', { name: 'Previous project' }).click();
  expect((await events()).map((entry) => entry[1])).toEqual(['page_view']);
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Projects' })
    .click();
  expect((await events()).map((entry) => entry[1])).toEqual(['page_view']);
  await page.getByRole('link', { name: 'Queue Relay' }).click();
  await expect
    .poll(async () => (await events()).map((entry) => entry[1]))
    .toEqual(['page_view', 'project_view']);
  await page.getByRole('button', { name: 'Analytics preferences' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const result = await new AxeBuilder({ page })
    .include('dialog')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(result.violations).toEqual([]);
  await page.getByRole('button', { name: 'Decline analytics' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(
    page.getByRole('button', { name: 'Analytics preferences' }),
  ).toBeFocused();
  expect(
    await page.evaluate(() =>
      Reflect.get(window, 'ga-disable-G-PORTFOLIOTEST'),
    ),
  ).toBe(true);
  await page.getByRole('link', { name: 'Resume', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Professional Summary' }),
  ).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download PDF' }).click();
  await download;
  expect(await events()).toEqual([]);
  expect(tagRequests).toBe(2);
  expect(errors).toEqual([]);
});

test('requested custom events fire only for successful and relevant actions', async ({
  page,
}) => {
  await page.route('https://www.googletagmanager.com/gtag/js?**', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: 'window.testTagLoaded = true;',
    }),
  );
  await page.addInitScript(() => {
    let copied = false;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async () => {
          if (!copied) {
            copied = true;
            throw new Error('Clipboard unavailable');
          }
        },
      },
    });
    document.addEventListener(
      'click',
      (click) => {
        if (!(click.target instanceof Element)) return;
        const link = click.target.closest<HTMLAnchorElement>(
          'a[data-event][target="_blank"]',
        );
        if (link) click.preventDefault();
      },
      true,
    );
  });
  const getEvents = () =>
    page.evaluate(() => {
      const tagWindow = window as Window & {
        dataLayer?: ArrayLike<unknown>[];
      };
      return (
        tagWindow.dataLayer
          ?.map((record) => Array.from(record))
          .filter(([type]) => type === 'event')
          .map(([, name]) => name) ?? []
      );
    });

  await page.goto(analyticsOrigin + '/');
  await page.getByRole('button', { name: 'Allow analytics' }).click();
  await expect.poll(getEvents).toEqual(['page_view']);

  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.locator('[data-email-status]')).toContainText(
    'Could not copy',
  );
  expect(await getEvents()).toEqual(['page_view']);
  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect.poll(getEvents).toEqual(['page_view', 'email_copy']);

  await page.getByRole('link', { name: 'GitHub' }).click();
  await page.getByRole('link', { name: 'LinkedIn' }).click();
  expect(await getEvents()).toEqual([
    'page_view',
    'email_copy',
    'github_click',
    'linkedin_click',
  ]);
  const customPayload = JSON.stringify(
    await page.evaluate(() => {
      const tagWindow = window as Window & {
        dataLayer?: ArrayLike<unknown>[];
      };
      return tagWindow.dataLayer
        ?.map((record) => Array.from(record))
        .filter(([type]) => type === 'event');
    }),
  );
  expect(customPayload).not.toContain('mailto:');
  expect(customPayload).not.toContain('makarandhinge@');
  expect(customPayload).not.toContain('github.com');
  expect(customPayload).not.toContain('linkedin.com');

  await page.goto(analyticsOrigin + '/blog');
  await expect.poll(getEvents).toEqual(['page_view', 'blog_view']);
  await page.goto(analyticsOrigin + '/changelog');
  await expect.poll(getEvents).toEqual(['page_view', 'changelog_view']);
  await page.goto(analyticsOrigin + '/resume');
  await expect.poll(getEvents).toEqual(['page_view', 'resume_view']);
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download PDF' }).click();
  await download;
  await expect
    .poll(getEvents)
    .toEqual(['page_view', 'resume_view', 'resume_download']);
  await page.goto(analyticsOrigin + '/projects/queue-relay');
  await expect.poll(getEvents).toEqual(['page_view', 'project_view']);
});
