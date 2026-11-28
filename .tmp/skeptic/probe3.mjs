import { chromium } from 'file:///X:/devkit_projects/projects/atlas/repo/atlas/web/node_modules/@playwright/test/index.mjs';

const BASE = 'http://127.0.0.1:4173';
const OUT = 'X:/devkit_projects/projects/atlas/.tmp/skeptic';
const PROJECTS = [
  { id: 1, name: 'Марафон', sphere_id: 1, status: 'idea', due_at: '2026-12-01' },
  { id: 2, name: 'Сон', sphere_id: 1, status: 'active', due_at: '2026-11-20' },
  { id: 3, name: 'Атлас', sphere_id: 2, status: 'active', due_at: '2026-12-15' },
  { id: 4, name: 'Стратегия Q1', sphere_id: 2, status: 'done', due_at: null },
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
    if (p.startsWith('/api/tasks')) return route.fulfill({ json: [] });
    return route.fulfill({ json: {} });
  });
}
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
await mock(page);
await page.goto(`${BASE}/projects`);
await page.getByRole('region', { name: 'Проекты по сферам' }).waitFor();
const state = () =>
  page.evaluate(() => {
    const s = document.querySelector('section');
    const t = document.querySelector('[role="table"]');
    const tr = document.querySelector('[role="columnheader"] button[aria-label^="Фильтр"]');
    return {
      sectionScrollLeft: s.scrollLeft,
      docScrollWidth: document.documentElement.scrollWidth,
      winScrollX: window.scrollX,
      tableX: Math.round(t.getBoundingClientRect().x),
      triggerX: tr ? Math.round(tr.getBoundingClientRect().x) : null,
    };
  });
console.log('initial', JSON.stringify(await state()));
await page.evaluate(() => document.querySelector('[role="columnheader"] button[aria-label^="Фильтр"]').click());
await page.waitForTimeout(700);
console.log('after-dom-click', JSON.stringify(await state()));
await page.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
await page.waitForTimeout(300);
await page.getByRole('button', { name: 'Фильтр: Статус' }).click();
await page.waitForTimeout(700);
console.log('after-pw-click', JSON.stringify(await state()));
await page.screenshot({ path: `${OUT}/390-filter-open2.png` });
await browser.close();
