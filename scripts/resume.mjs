import { chromium } from '@playwright/test';
import { once } from 'node:events';
import { serve } from './serve-static.mjs';

const server = serve();
server.listen(0, '127.0.0.1');
let browser;
try {
  await once(server, 'listening');
  const { port } = server.address();
  browser = await chromium.launch();
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const response = await page.goto('http://127.0.0.1:' + port + '/resume');
  if (!response?.ok())
    throw new Error(
      'Build the site with npm run build before generating the PDF.',
    );
  await page.evaluate(async () => {
    await document.fonts.ready;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) return;
    const origin = new URL(canonical.href).origin;
    for (const anchor of document.querySelectorAll(
      '.resume-body a[href^="/projects/"]',
    )) {
      if (origin === 'https://example.com')
        anchor.replaceWith(anchor.textContent);
      else anchor.href = new URL(anchor.getAttribute('href'), origin).href;
    }
  });
  await page.pdf({
    path: 'public/resume.pdf',
    preferCSSPageSize: true,
    tagged: true,
    outline: true,
  });
  console.log('Generated public/resume.pdf. Rebuild to copy it into dist.');
} finally {
  await browser?.close();
  server.close();
}
