import { chromium } from 'file:///X:/devkit_projects/projects/atlas/repo/atlas/web/node_modules/@playwright/test/index.mjs';

const BASE = 'http://127.0.0.1:4173';
const PROJECTS = [
  { id: 1, name: 'Марафон', sphere_id: 1, status: 'idea', due_at: '2026-12-01' },
  { id: 2, name: 'Сон', sphere_id: 1, status: 'active', due_at: '2026-11-20' },
  { id: 3, name: 'Атлас', sphere_id: 2, status: 'active', due_at: '2026-12-15' },
];
const SPHERES = [
  { id: 1, name: 'Здоровье', color: '#22c55e' },
  { id: 2, name: 'Работа', color: '#3b82f6' },
];
async function mock(page) {
  await page.route('**/sw.js', (r) => r.fulfill({ body: '', contentType: 'application/javascript' }));
  await page.route((u) => u.pathname.startsWith('/api/'), (route) => {
    const p = new URL(route.request().url()).pathname;
    if (p === '/api/me') return route.fulfill({ json: { id: 1, username: 'demo', is_owner: true } });
    if (p === '/api/profile') return route.fulfill({ json: { data: { onboarding_done: true }, summary: null } });
    if (p === '/api/notifications') return route.fulfill({ json: { items: [], unread_count: 0 } });
    if (p === '/api/spheres') return route.fulfill({ json: SPHERES });
    if (p === '/api/projects') return route.fulfill({ json: PROJECTS });
    if (p === '/api/projects/3') return route.fulfill({ json: PROJECTS[2] });
    if (p.startsWith('/api/tasks')) return route.fulfill({ json: [] });
    return route.fulfill({ json: {} });
  });
}
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await mock(page);
await page.goto(`${BASE}/projects`);
await page.getByRole('region', { name: 'Проекты по сферам' }).waitFor();
// навигация в ProjectPage
await page.getByRole('link', { name: 'Атлас' }).click();
await page.waitForTimeout(600);
console.log('navUrl', page.url());

// disabled "Сбросить" в чистом состоянии и URL после клика
await page.goto(`${BASE}/projects`);
await page.getByRole('region', { name: 'Проекты по сферам' }).waitFor();
await page.getByRole('button', { name: 'Фильтр: Статус' }).click();
await page.waitForTimeout(300);
const reset = page.getByRole('button', { name: 'Сбросить', exact: true });
console.log('resetDisabledDefault', await reset.isDisabled());
await reset.click();
await page.waitForTimeout(300);
console.log('urlAfterReset', page.url());
// активная сортировка Проект: aria-sort и иконки
await page.getByRole('button', { name: 'Сортировать по «Проект»' }).click();
console.log('ariaSort', JSON.stringify(await page.evaluate(() =>
  Array.from(document.querySelectorAll('[role="columnheader"]')).map((h) => ({ t: h.textContent.trim(), s: h.getAttribute('aria-sort') })),
)));
console.log('urlAfterSort', page.url());
await browser.close();
