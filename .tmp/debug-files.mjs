import { chromium } from 'file:///X:/devkit_projects/projects/atlas/repo/atlas/web/node_modules/@playwright/test/index.mjs';
const browser = await chromium.launch();
const context = await browser.newContext({ serviceWorkers: 'block' }); const page = await context.newPage();
page.on('request', (r) => { if (r.url().includes('/api/')) console.log('REQ', r.method(), r.url()); });
page.on('response', (r) => { if (r.url().includes('/api/')) console.log('RES', r.status(), r.url()); });
page.on('console', (m) => console.log('CONSOLE', m.type(), m.text()));
await page.route('**/sw.js', (route) => route.fulfill({ body: '', contentType: 'application/javascript' }));
await page.route((url) => url.pathname.startsWith('/api/'), async (route) => {
  const path = new URL(route.request().url()).pathname;
  console.log('MOCK', path);
  if (path === '/api/me') return route.fulfill({ json: { id: 1, username: 'demo', is_owner: true } });
  if (path === '/api/profile') return route.fulfill({ json: { data: { onboarding_done: true }, summary: null, updated_at: null } });
  if (path === '/api/notifications') return route.fulfill({ json: { items: [], unread_count: 0 } });
  return route.fulfill({ json: {} });
});
await page.goto('http://127.0.0.1:8100/files', { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);
console.log('BODY', (await page.locator('body').innerText()).slice(0, 300));
await browser.close();


