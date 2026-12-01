import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const browser = await chromium.launch();
try {
  const tab = await browser.newPage({ viewport: { width: 180, height: 180 } });
  const icon = await readFile('public/favicon.svg', 'utf8');
  await tab.setContent(
    '<style>body{margin:0}svg{width:180px;height:180px;display:block}</style>' +
      icon,
  );
  await tab.screenshot({
    path: 'public/apple-touch-icon.png',
    omitBackground: true,
  });
  const font = await readFile(
    'node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
  );
  await tab.setViewportSize({ width: 1200, height: 630 });
  await tab.setContent(`<style>
    @font-face {font-family:JM;src:url(data:font/woff2;base64,${font.toString('base64')}) format('woff2');font-weight:100 800}
    body{margin:0;background:#fff21a;color:#171717;font-family:JM,monospace;padding:64px 76px}
    .brand{background:#171717;color:#fff21a;display:inline-block;border-radius:40px;padding:12px 20px;font-size:25px;font-weight:800}
    h1{font-size:110px;letter-spacing:-11px;line-height:.94;margin:67px 0 0}
    svg{position:absolute;right:88px;top:192px;width:220px}
    </style><div class="brand">&lt;MMH /&gt;</div><h1>Backend<br>Developer.</h1>
    <svg viewBox="0 0 240 240"><path d="M0 40h240M0 80h240M0 120h240M0 160h240M0 200h240M40 0v240M80 0v240M120 0v240M160 0v240M200 0v240" fill="none" stroke="#776f12" opacity=".45"/><path d="M146 40h38L94 200H56Z" fill="#a668ff" stroke="#171717" stroke-width="2"/></svg>`);
  await tab.evaluate(() => document.fonts.ready);
  await tab.screenshot({ path: 'public/images/social.png' });
} finally {
  await browser.close();
}
