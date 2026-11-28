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
  { id: 5, name: 'Старый проект', sphere_id: 2, status: 'archived', due_at: '2026-10-01' },
  { id: 6, name: 'Планы', sphere_id: 2, status: 'planned', due_at: '2026-12-20' },
  { id: 7, name: 'Пауза', sphere_id: 1, status: 'paused', due_at: '2026-11-25' },
];

async function mock(page) {
  await page.route('**/sw.js', (r) => r.fulfill({ body: '', contentType: 'application/javascript' }));
  await page.route(
    (u) => u.pathname.startsWith('/api/'),
    (route) => {
      const p = new URL(route.request().url()).pathname;
      if (p === '/api/me') return route.fulfill({ json: { id: 1, username: 'demo', is_owner: true } });
      if (p === '/api/profile') return route.fulfill({ json: { data: { onboarding_done: true }, summary: null } });
      if (p === '/api/notifications') return route.fulfill({ json: { items: [], unread_count: 0 } });
      if (p === '/api/spheres') return route.fulfill({ json: SPHERES });
      if (p === '/api/projects') return route.fulfill({ json: PROJECTS });
      if (p.startsWith('/api/tasks')) return route.fulfill({ json: [] });
      return route.fulfill({ json: {} });
    },
  );
}

const browser = await chromium.launch();

// 1) мобильная ширина 390 + открытый фильтр
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await mock(page);
  await page.goto(`${BASE}/projects`);
  await page.getByRole('region', { name: 'Проекты по сферам' }).waitFor();
  await page.screenshot({ path: `${OUT}/390-closed.png` });
  await page.getByRole('button', { name: 'Фильтр: Статус' }).click();
  await page.waitForTimeout(600);
  console.log('390 popover', JSON.stringify(await page.evaluate(() => {
    const g = document.querySelector('[role="group"][aria-label^="Фильтр"]');
    const r = g.getBoundingClientRect();
    const wrappers = Array.from(g.querySelectorAll('.ant-checkbox-wrapper')).map((c) => {
      const b = c.getBoundingClientRect();
      return { t: c.textContent.trim(), x: Math.round(b.x), right: Math.round(b.right) };
    });
    const reset = Array.from(g.querySelectorAll('button')).map((b) => {
      const br = b.getBoundingClientRect();
      return { t: b.textContent.trim(), x: Math.round(br.x), right: Math.round(br.right) };
    });
    return { group: { x: Math.round(r.x), right: Math.round(r.right), w: Math.round(r.width) }, innerWidth: window.innerWidth, docScrollWidth: document.documentElement.scrollWidth, wrappers, reset };
  })));
  await page.screenshot({ path: `${OUT}/390-filter-open.png`, fullPage: false });
  await ctx.close();
}

// 2) поиск без совпадений (1440)
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await mock(page);
  await page.goto(`${BASE}/projects`);
  await page.getByRole('region', { name: 'Проекты по сферам' }).waitFor();
  await page.getByLabel('Поиск по сферам и проектам').fill('zzz');
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/search-no-match.png` });
  console.log('search', JSON.stringify({
    url: page.url(),
    searchInputs: await page.locator('input').count(),
    active: await page.evaluate(() => document.activeElement.tagName),
  }));
  await ctx.close();
}

// 3) фильтр скрыл всё: фокус
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await mock(page);
  await page.goto(`${BASE}/projects?status=idea,planned,active,paused,done,archived&statusMode=hide`);
  await page.getByText('Всё скрыто фильтром').waitFor();
  await page.getByRole('button', { name: 'Сбросить фильтр' }).focus();
  await page.screenshot({ path: `${OUT}/all-hidden.png` });
  console.log('all-hidden', JSON.stringify({
    active: await page.evaluate(() => ({ tag: document.activeElement.tagName, text: document.activeElement.textContent.trim() })),
    searchPresent: await page.getByLabel('Поиск по сферам и проектам').count(),
  }));
  await ctx.close();
}

await browser.close();
