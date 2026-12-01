import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile } from 'node:fs/promises';
import { serve } from './serve-static.mjs';

const directory = 'lighthouse-report';
await mkdir(directory, { recursive: true });
const server = serve();
server.listen(0, '127.0.0.1');
try {
  await once(server, 'listening');
  const { port } = server.address();
  const scenarios = [
    ['home-intro', '/', false],
    ['home-direct', '/#home', false],
    ['article', '/blog/idempotent-write-apis', false],
    ['home-desktop', '/', true],
  ];
  for (const [name, path, desktop] of scenarios) {
    const reportPath = directory + '/' + name + '.json';
    const processHandle = spawn(
      process.execPath,
      [
        'node_modules/lighthouse/cli/index.js',
        'http://127.0.0.1:' + port + path,
        '--only-categories=performance,accessibility,best-practices,seo',
        '--chrome-path=' + chromium.executablePath(),
        '--chrome-flags=--headless --no-sandbox',
        '--output=json',
        '--output-path=' + reportPath,
        '--quiet',
        ...(desktop ? ['--preset=desktop'] : []),
      ],
      { stdio: 'inherit' },
    );
    const [code] = await once(processHandle, 'exit');
    if (code !== 0) throw new Error('Lighthouse failed for ' + name);
    const { categories, audits } = JSON.parse(
      await readFile(reportPath, 'utf8'),
    );
    console.log(
      name,
      Object.fromEntries(
        Object.entries(categories).map(([key, { score }]) => [
          key,
          Math.round(score * 100),
        ]),
      ),
      {
        lcp: audits['largest-contentful-paint'].displayValue,
        tbt: audits['total-blocking-time'].displayValue,
        cls: audits['cumulative-layout-shift'].displayValue,
      },
    );
  }
} finally {
  server.close();
}
