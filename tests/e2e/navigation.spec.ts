import { expect, test, type Page } from '@playwright/test';

const pill = '[data-nav-indicator]';
const active = '.nav-desktop a[aria-current]';

async function expectAligned(page: Page) {
  await expect
    .poll(async () =>
      page.locator(pill).evaluate((indicator, selector) => {
        const link = document.querySelector(selector);
        if (!link) return Infinity;
        const actual = indicator.getBoundingClientRect();
        const expected = link.getBoundingClientRect();
        return Math.max(
          Math.abs(actual.left - expected.left),
          Math.abs(actual.width - expected.width),
        );
      }, active),
    )
    .toBeLessThan(0.75);
}

async function scrollToSection(page: Page, section: string) {
  await page
    .locator('#' + section)
    .evaluate((target) => target.scrollIntoView({ behavior: 'instant' }));
}

test('one pill tracks scrolling, retargets mid-animation, and follows clicks', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => sessionStorage.setItem('mmh:intro', 'seen'));
  const motionRequest = page.waitForResponse(/\/_astro\/gsap\..*\.js$/);
  await page.goto('/');
  await motionRequest;
  await expect(page.locator(pill)).toHaveCount(1);
  await expect(page.locator(pill)).toHaveCSS(
    'background-color',
    'rgb(166, 104, 255)',
  );
  await expectAligned(page);

  const motion = await page.locator(pill).evaluate(async (indicator) => {
    const tick = () => new Promise(requestAnimationFrame);
    const initial = indicator.getBoundingClientRect();
    const experience = document.querySelector(
      '.nav-desktop [data-section="experience"]',
    )!;
    const blog = document.querySelector('.nav-desktop [data-section="blog"]')!;
    const experienceTarget = experience.getBoundingClientRect();
    const blogTarget = blog.getBoundingClientRect();
    document
      .getElementById('experience')
      ?.scrollIntoView({ behavior: 'instant' });
    let moving = indicator.getBoundingClientRect();
    for (
      let frame = 0;
      frame < 20 && moving.left <= initial.left + 1;
      frame++
    ) {
      await tick();
      moving = indicator.getBoundingClientRect();
    }
    document.getElementById('blog')?.scrollIntoView({ behavior: 'instant' });
    await tick();
    await tick();
    const retargeted = indicator.getBoundingClientRect();
    return {
      xInterpolated:
        moving.left > initial.left && moving.left < experienceTarget.left,
      widthInterpolated:
        moving.width > initial.width && moving.width < experienceTarget.width,
      retargetedWithoutJump:
        retargeted.left >= moving.left && retargeted.left < blogTarget.left,
    };
  });
  expect(motion).toEqual({
    xInterpolated: true,
    widthInterpolated: true,
    retargetedWithoutJump: true,
  });
  await expect(page.locator(active)).toHaveText('Blog');
  await expectAligned(page);

  const sections = [
    'Home',
    'About',
    'Skills',
    'Experience',
    'Projects',
    'Blog',
    'Contact',
  ];
  for (const label of [...sections, ...sections.slice(0, -1).reverse()]) {
    await scrollToSection(page, label.toLowerCase());
    await expect(page.locator(active)).toHaveText(label);
    await expectAligned(page);
  }

  for (const section of ['education', 'certifications']) {
    await scrollToSection(page, section);
    await expect(page.locator(active)).toHaveText('Blog');
    await expectAligned(page);
  }

  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  const about = nav.getByRole('link', { name: 'About', exact: true });
  await about.click();
  await expect(page).toHaveURL(/#about$/);
  await expect(about).toHaveAttribute('aria-current', 'location');
  await expectAligned(page);
  await expect(about).toHaveCSS('color', 'rgb(23, 23, 23)');
  await expect(about).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');

  // Scroll a few pixels on either side of the active-section threshold.
  const nearBoundary = await page
    .locator('#about')
    .evaluate(
      (section) =>
        window.scrollY +
        section.getBoundingClientRect().top -
        Math.min(230, innerHeight * 0.32),
    );
  for (const top of [nearBoundary + 2, nearBoundary - 2, nearBoundary + 2]) {
    await page.evaluate(async (y) => {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
    }, top);
    await expect(about).toHaveAttribute('aria-current', 'location');
  }

  await nav.getByRole('link', { name: 'Home', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator(active)).toHaveText('Home');
  await expectAligned(page);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test('the pill aligns after fonts and resize, follows deep links, and respects reduced motion', async ({
  page,
}) => {
  let releaseFont!: () => void;
  const fontGate = new Promise<void>((resolve) => {
    releaseFont = resolve;
  });
  await page.route(/jetbrains-mono.*\.woff2$/, async (route) => {
    await fontGate;
    await route.continue();
  });
  await page.goto('/#projects', { waitUntil: 'domcontentloaded' });
  try {
    await expect(page.locator(pill)).toBeVisible();
    await expectAligned(page);
  } finally {
    releaseFont();
  }
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await expect(page.locator(active)).toHaveText('Projects');
  await expectAligned(page);

  await page.setViewportSize({ width: 1024, height: 768 });
  await expectAligned(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(pill)).toBeHidden();
  await page.getByText('Menu', { exact: true }).click();
  await page.getByRole('link', { name: 'Skills', exact: true }).click();
  await expect(page).toHaveURL(/#skills$/);
  await expect(
    page.getByRole('link', { name: 'Skills', exact: true }),
  ).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator(active)).toHaveText('Skills');
  await expectAligned(page);

  const progress = await page.locator(pill).evaluate(async (indicator) => {
    document.getElementById('about')?.scrollIntoView({ behavior: 'instant' });
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    const about = document.querySelector(
      '.nav-desktop [data-section="about"]',
    )!;
    return Math.abs(
      about.getBoundingClientRect().left -
        indicator.getBoundingClientRect().left,
    );
  });
  expect(progress).toBeLessThan(0.75);

  await page.goto('/projects/queue-relay');
  await expect(page.locator(active)).toHaveText('Projects');
  await expectAligned(page);
  await page.goto('/resume');
  const resumeShortcut = page.getByRole('link', { name: 'Resume' });
  await expect(resumeShortcut).toHaveAttribute('aria-current', 'page');
  await expect(page.locator(pill)).toBeHidden();
});

test('Resume shortcut and navigation stay aligned and separated at every viewport', async ({
  page,
}) => {
  const widths = [320, 375, 390, 768, 850, 851, 1024, 1440, 1920];

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const geometry = await page.evaluate(() => {
      const nav = document.querySelector('.nav-pill')!.getBoundingClientRect();
      const resume = document
        .querySelector('.resume-shortcut')!
        .getBoundingClientRect();
      const resumeArtwork = document
        .querySelector('.resume-shortcut svg')!
        .getBoundingClientRect();
      const changelog = document
        .querySelector('.changelog-shortcut')!
        .getBoundingClientRect();
      return {
        navCenter: nav.left + nav.width / 2,
        navLeft: nav.left,
        navRight: nav.right,
        viewportCenter: innerWidth / 2,
        navTop: nav.top,
        navHeight: nav.height,
        resumeRight: resume.right,
        resumeArtworkRight: resumeArtwork.right,
        resumeArtworkWidth: resumeArtwork.width,
        resumeCenter: resume.top + resume.height / 2,
        changelogLeft: changelog.left,
        changelogCenter: changelog.top + changelog.height / 2,
      };
    });
    expect(
      Math.abs(geometry.navCenter - geometry.viewportCenter),
    ).toBeLessThanOrEqual(1);
    expect(geometry.resumeRight).toBeLessThanOrEqual(geometry.navLeft);
    expect(geometry.resumeArtworkRight + 2).toBeLessThanOrEqual(
      geometry.navLeft,
    );
    expect(geometry.resumeArtworkWidth).toBe(width <= 740 ? 60 : 68);
    expect(geometry.navRight + 4).toBeLessThanOrEqual(geometry.changelogLeft);
    expect(
      Math.abs(
        geometry.resumeCenter - (geometry.navTop + geometry.navHeight / 2),
      ),
    ).toBeLessThanOrEqual(1);
    expect(
      Math.abs(geometry.resumeCenter - geometry.changelogCenter),
    ).toBeLessThanOrEqual(1);
  }

  const skip = page.getByRole('link', { name: 'Skip to content' });
  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  const skipBox = (await skip.boundingBox())!;
  const resumeBox = (await page.locator('.resume-shortcut').boundingBox())!;
  const skipTop = skipBox.y;
  const resumeBottom = resumeBox.y + resumeBox.height;
  expect(skipTop).toBeGreaterThan(resumeBottom);

  const resume = page.getByRole('link', { name: 'Resume' });
  await expect(resume).toHaveAttribute('href', '/resume');
  await resume.focus();
  await expect(resume).toBeFocused();
  await page.goto('/resume');
  await expect(page.getByRole('link', { name: 'Resume' })).toHaveAttribute(
    'aria-current',
    'page',
  );
});
