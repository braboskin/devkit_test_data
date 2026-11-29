import { createRequire } from 'node:module';

const require = createRequire(
  'X:/devkit_projects/projects/atlas/repo/atlas/web/package.json',
);
const { chromium } = require('@playwright/test');

const URL =
  'file:///X:/devkit_projects/projects/atlas/.tmp/design/mockup-task-xl.html';
const OUT = 'X:/devkit_projects/projects/atlas/.tmp/design/out';

const TARGETS = [
  { hash: 'dataset', name: 'xl-dataset', width: 2560, height: 1300 },
  { hash: 'group', name: 'xl-group', width: 2560, height: 1300 },
  { hash: 'dataset', name: 'xl-dataset-1440', width: 1440, height: 1000 },
  { hash: 'task', name: 'xl-task', width: 1440, height: 1200 },
  { hash: 'edit', name: 'xl-edit', width: 1440, height: 1320 },
  { hash: 'create', name: 'xl-create', width: 1440, height: 1000 },
];

async function main() {
  const browser = await chromium.launch();
  for (const target of TARGETS) {
    const context = await browser.newContext({
      viewport: { width: target.width, height: target.height },
      deviceScaleFactor: 1.5,
    });
    const page = await context.newPage();
    await page.goto(`${URL}#${target.hash}`);
    await page.addStyleTag({ content: '.demo-nav { display: none !important; }' });
    await page.waitForTimeout(450);
    const path = `${OUT}/${target.name}.png`;
    await page.screenshot({ path });
    console.log('shot', path);
    await context.close();
  }
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
