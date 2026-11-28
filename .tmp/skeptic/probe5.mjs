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
const box = await page.getByRole('button', { name: 'Фильтр: Статус' }).boundingBox();
console.log('box', JSON.stringify(box));
await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
await page.waitForTimeout(800);
console.log('after-mouse-open', JSON.stringify(await page.evaluate(() => {
  const s = document.querySelector('section');
  const g = document.querySelector('[role="group"][aria-label^="Фильтр"]');
  const r = g ? g.getBoundingClientRect() : null;
  return {
    scrollLeft: s.scrollLeft,
    docScrollWidth: document.documentElement.scrollWidth,
    group: r ? { x: Math.round(r.x), right: Math.round(r.right), w: Math.round(r.width) } : null,
  };
})));
await page.screenshot({ path: `${OUT}/390-mouse-open.png` });
// проверим: доступны ли все чекбоксы (второй столбец) по клику
const info = await page.evaluate(() => {
  const g = document.querySelector('[role="group"][aria-label^="Фильтр"]');
  const ws = Array.from(g.querySelectorAll('.ant-checkbox-wrapper')).map((c) => {
    const b = c.getBoundingClientRect();
    return { t: c.textContent.trim(), x: Math.round(b.x), right: Math.round(b.right) };
  });
  const gp = getComputedStyle(g.querySelector('.ant-checkbox-wrapper').parentElement);
  return { ws, parentDisplay: gp.display, cols: gp.gridTemplateColumns };
});
console.log('menu', JSON.stringify(info));
await browser.close();
