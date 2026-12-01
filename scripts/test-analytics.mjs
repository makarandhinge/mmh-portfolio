import { spawnSync } from 'node:child_process';
import { serve } from './serve-static.mjs';

const output = '.test-build/analytics';
const result = spawnSync(
  process.execPath,
  ['node_modules/astro/bin/astro.mjs', 'build', '--outDir', output],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      ASTRO_TELEMETRY_DISABLED: '1',
      VERCEL_ENV: 'production',
      PUBLIC_ENABLE_ANALYTICS: 'true',
      PUBLIC_GA_MEASUREMENT_ID: 'G-PORTFOLIOTEST',
    },
  },
);
if (result.status !== 0) process.exit(result.status ?? 1);
serve(output).listen(4382, '127.0.0.1');
