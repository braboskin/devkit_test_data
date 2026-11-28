import { chromium } from 'file:///X:/devkit_projects/projects/atlas/repo/atlas/web/node_modules/@playwright/test/index.mjs';

const BASE = 'http://127.0.0.1:4173';
const OUT = 'X:/devkit_projects/projects/atlas/.tmp/skeptic';
const SPHERES = [
  { id: 1, name: 'Здоровье', color: '#22c55e' },
  { id: 2, name: 'Работа', color: '#3b82f6' },
];
const PROJECTS = [
  { id: 1, name: 'Марафон', sphere_id: 1, status: 'idea', due_at: '2026-12-01' },
  { id: 2, name: 'Сон', sphere_id: 1, status: 'active', due_at: '2026-11-20' },
  { id: 3, name: 'Атлас', sphere_id: 2, status: 'active', due_at: '2026-12-15' },
  { id: 4, name: 'Стратегия Q1', sphere_id: 2, status: 'done', due_at: null },
];
const TASKS = [
  { id: 1, title: 'A', status: 'done', priority: 'medium', tags: [], project_id: 3 },
  { id: 2, title: 'B', status: 'done', priority: 'medium', tags: [], project_id: 3 },
  { id: 3, title: 'C', status: 'done', priority: 'medium', tags: [], project_id: 3 },
  { id: 4, title: 'D', status: 'todo', priority: 'medium', tags: [], project_id: 3 },
  { id: 5, title: 'cancel', status: 'cancelled', priority: 'medium', tags: [], project_id: 3 },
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
    if (p.startsWith('/api/tasks')) return route.fulfill({ json: TASKS });
    return route.fulfill({ json: {} });
  });
}
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await mock(page);

// выравнивание: шапка vs ячейка статуса и прогресса
await page.goto(BASE + '/projects');
await page.getByRole('region', { name: 'Проекты по сферам' }).waitFor();
await page.waitForTimeout(300);
console.log('align', JSON.stringify(await page.evaluate(() => {
  const header = Array.from(document.querySelectorAll('[role="columnheader"]')).map((h) => ({ t: h.textContent.trim(), x: Math.round(h.getBoundingClientRect().x) }));
  const rows = Array.from(document.querySelectorAll('[id^="dataset-"] > div'));
  const row = rows.find((r) => r.querySelector('a'));
  const cells = row ? Array.from(row.children).map((c) => ({ text: c.textContent.trim().slice(0, 20), x: Math.round(c.getBoundingClientRect().x) })) : [];
  return { header, cells };
})));
await page.screenshot({ path: `${OUT}/new-1440.png` });

// прогресс при отменённой задаче
console.log('progressRows', JSON.stringify(await page.evaluate(() =>
  Array.from(document.querySelectorAll('[id^="dataset-"]')).map((g) => g.textContent.replace(/\s+/g, ' ').trim().slice(0, 120)),
)));

// всё скрыто фильтром
await page.goto(BASE + '/projects?status=idea,planned,active,paused,done,archived&statusMode=hide');
await page.getByText('Всё скрыто фильтром').waitFor();
console.log('allHidden', JSON.stringify({
  inputs: await page.locator('input').count(),
  reset: await page.getByRole('button', { name: 'Сбросить фильтр' }).count(),
  active: await page.evaluate(() => document.activeElement.tagName),
}));
await ctx.close();

// 390: меню фильтра fits, шапка
const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 } });
const p2 = await ctx2.newPage();
await mock(p2);
await p2.goto(BASE + '/projects');
await p2.getByRole('region', { name: 'Проекты по сферам' }).waitFor();
const box = await p2.getByRole('button', { name: 'Фильтр: Статус' }).boundingBox();
await p2.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
await p2.waitForTimeout(600);
console.log('390', JSON.stringify(await p2.evaluate(() => {
  const g = document.querySelector('[role="group"][aria-label^="Фильтр"]');
  const r = g.getBoundingClientRect();
  return { group: { x: Math.round(r.x), right: Math.round(r.right) }, innerWidth: window.innerWidth, docScrollWidth: document.documentElement.scrollWidth };
})));
await p2.screenshot({ path: `${OUT}/new-390-filter.png` });
await ctx2.close();
await browser.close();
