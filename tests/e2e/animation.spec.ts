import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'no-preference' });

test('intro plays once, skip restores focus and allows navigation', async ({
  page,
}) => {
  await page.goto('/');
  const skip = page.getByRole('button', { name: 'Skip intro' });
  await expect(skip).toBeFocused();
  await skip.click();
  await expect(skip).toBeHidden();
  await expect(page.locator('main')).toBeFocused();
  await expect(page.locator('html')).not.toHaveClass(/intro-lock/);
  await page.getByRole('link', { name: 'Explore My Work' }).click();
  await expect(page).toHaveURL(/#projects$/);
  await page.goto('/');
  await expect(skip).toBeHidden();
  expect(await page.evaluate(() => sessionStorage.getItem('mmh:intro'))).toBe(
    'seen',
  );
});

test('intro makes both stages visible and completes automatically', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('[data-intro]')).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator('[data-intro-hello]')
        .evaluate((element) => element.getBoundingClientRect().top),
    )
    .toBeLessThan(20);
  await expect(page.locator('[data-intro]')).toBeHidden();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('reduced motion, deep links, and script failures leave content available', async ({
  page,
}) => {
  await page.goto('/blog/idempotent-write-apis');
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
  await page.getByRole('link', { name: 'Explore My Work' }).click();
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
    await expect(page.locator('.project-card')).toHaveCount(3);
  } finally {
    await context.close();
  }
});
