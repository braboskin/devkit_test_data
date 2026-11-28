import { chromium } from 'file:///X:/devkit_projects/projects/atlas/repo/atlas/web/node_modules/@playwright/test/index.mjs';

const BASE = 'http://127.0.0.1:4173';
const PROJECTS = [];
for (let i = 1; i <= 20; i += 1) {
  PROJECTS.push({ id: i, name: 'Проект ' + String(i).padStart(2, '0'), sphere_id: 1, status: 'active', due_at: '2026-12-0' + ((i % 9) + 1) });
}
const SPHERES = [
  { id: 1, name: 'Здоровье', color: '#22c55e' },
  { id: 2, name: 'Работа', color: '#3b82f6' },
];
PROJECTS.push({ id: 99, name: 'Атлас', sphere_id: 2, status: 'active', due_at: '2026-12-15' });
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
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await mock(page);
await page.goto(`${BASE}/projects`);
await page.getByRole('region', { name: 'Проекты по сферам' }).waitFor();

// сколько Tab до первого чекбокса в поповере
await page.getByRole('button', { name: 'Фильтр: Статус' }).focus();
await page.keyboard.press('Enter');
await page.waitForTimeout(300);
let steps = 0;
let inside = false;
const trace = [];
while (steps < 90) {
  await page.keyboard.press('Tab');
  steps += 1;
  const a = await page.evaluate(() => {
    const el = document.activeElement;
    return {
      tag: el.tagName,
      label: el.getAttribute('aria-label'),
      role: el.getAttribute('role'),
      text: (el.textContent || '').trim().slice(0, 30),
      inPopover: Boolean(el.closest('[role="group"][aria-label^="Фильтр"]')),
    };
  });
  if (steps <= 6) trace.push(a);
  if (a.inPopover) { inside = true; trace.push({ stop: steps, ...a }); break; }
}
console.log('tabStopsToFilter', steps, 'inside', inside, JSON.stringify(trace));

// поповер всё ещё открыт после ухода фокуса?
console.log('openAfterTabAway', await page.evaluate(() => {
  const tr = document.querySelector('[role="columnheader"] button[aria-label^="Фильтр"]');
  return { expanded: tr.getAttribute('aria-expanded'), visibleGroup: Boolean(document.querySelector('[role="group"][aria-label^="Фильтр"]')) };
}));

// поповер открыт -> первый чекбокс кликается мышью, фокус остаётся?
await page.getByRole('checkbox', { name: /^Активные/ }).click();
console.log('afterCheckbox', JSON.stringify(await page.evaluate(() => ({ tag: document.activeElement.tagName, label: document.activeElement.getAttribute('aria-label'), text: document.activeElement.textContent.trim().slice(0, 30) }))));
await browser.close();
