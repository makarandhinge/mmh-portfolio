import { spawnSync } from 'node:child_process';
import { serve } from './serve-static.mjs';

const fixtures = [
  {
    output: '.test-build/analytics',
    port: 4382,
    environment: {
      VERCEL_ENV: 'production',
      PUBLIC_SITE_URL: 'https://makarandhinge.dev',
      PUBLIC_GA_MEASUREMENT_ID: 'G-PORTFOLIOTEST',
    },
  },
  {
    output: '.test-build/local',
    port: 4383,
    environment: {
      VERCEL_ENV: '',
      PUBLIC_SITE_URL: 'https://makarandhinge.dev',
      PUBLIC_GA_MEASUREMENT_ID: 'G-PORTFOLIOTEST',
    },
  },
  {
    output: '.test-build/preview',
    port: 4384,
    environment: {
      VERCEL_ENV: 'preview',
      PUBLIC_SITE_URL: 'https://makarandhinge.dev',
      PUBLIC_GA_MEASUREMENT_ID: 'G-PORTFOLIOTEST',
    },
  },
  {
    output: '.test-build/wrong-origin',
    port: 4385,
    environment: {
      VERCEL_ENV: 'production',
      PUBLIC_SITE_URL: 'https://preview.makarandhinge.dev',
      PUBLIC_GA_MEASUREMENT_ID: 'G-PORTFOLIOTEST',
    },
  },
  {
    output: '.test-build/missing-id',
    port: 4386,
    environment: {
      VERCEL_ENV: 'production',
      PUBLIC_SITE_URL: 'https://makarandhinge.dev',
      PUBLIC_GA_MEASUREMENT_ID: '',
    },
  },
];

for (const fixture of fixtures) {
  const result = spawnSync(
    process.execPath,
    ['node_modules/astro/bin/astro.mjs', 'build', '--outDir', fixture.output],
    {
      stdio: 'inherit',
      env: {
        ...process.env,
        ...fixture.environment,
        ASTRO_TELEMETRY_DISABLED: '1',
      },
    },
  );
  if (result.status !== 0) process.exit(result.status ?? 1);
  serve(fixture.output).listen(fixture.port, '127.0.0.1');
}
