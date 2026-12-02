import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const analyticsOrigin = 'http://127.0.0.1:4382';

test('default build has no Google Analytics tag or consent controls', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto('/');
  await expect(page.locator('[data-analytics-id]')).toHaveCount(0);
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
