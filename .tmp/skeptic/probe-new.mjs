import { chromium } from 'file:///X:/devkit_projects/projects/atlas/repo/atlas/web/node_modules/@playwright/test/index.mjs';
import AxeBuilder from 'file:///X:/devkit_projects/projects/atlas/repo/atlas/web/node_modules/@axe-core/playwright/dist/index.mjs';

const BASE = 'http://127.0.0.1:4173';
const OUT = 'X:/devkit_projects/projects/atlas/.tmp/skeptic';
const SPHERES = [
  { id: 1, name: 'Здоровье', color: '#22c55e' },
  { id: 2, name: 'Работа', color: '#3b82f6' },
];
const PROJECTS = [
  { id: 1, name: 'Марафон', sphere_id: 1, status: 'idea', due_at: '2026-12-01', description: 'тренировочный план' },
  { id: 2, name: 'Сон', sphere_id: 1, status: 'active', due_at: '2026-11-20', description: 'гигиена сна' },
  { id: 3, name: 'Атлас', sphere_id: 2, status: 'active', due_at: '2026-12-15', description: 'личная ОС знаний' },
  { id: 4, name: 'Стратегия Q1', sphere_id: 2, status: 'done', due_at: null, description: 'планирование' },
  { id: 5, name: 'Старый проект', sphere_id: 2, status: 'archived', due_at: '2026-10-01', description: null },
  { id: 6, name: 'Планы', sphere_id: 2, status: 'planned', due_at: '2026-12-20', description: null },
  { id: 7, name: 'Пауза', sphere_id: 1, status: 'paused', due_at: '2026-11-25', description: null },
];
const TASKS = [
  { id: 1, title: 'Бег', status: 'done', priority: 'medium', tags: [], project_id: 1 },
  { id: 2, title: 'План', status: 'todo', priority: 'medium', tags: [], project_id: 1 },
  { id: 3, title: 'A', status: 'done', priority: 'medium', tags: [], project_id: 3 },
  { id: 4, title: 'B', status: 'done', priority: 'medium', tags: [], project_id: 3 },
  { id: 5, title: 'C', status: 'done', priority: 'medium', tags: [], project_id: 3 },
  { id: 6, title: 'D', status: 'todo', priority: 'medium', tags: [], project_id: 3 },
  { id: 7, title: 'cancel', status: 'cancelled', priority: 'medium', tags: [], project_id: 3 },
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
async function open(browser, url = '/projects') {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await mock(page);
  await page.goto(BASE + url);
  await page.getByRole('region', { name: 'Проекты по сферам' }).waitFor();
  return { ctx, page };
}
const out = {};
const browser = await chromium.launch();
try {
  // A. поиск без совпадений на новом билде
  {
    const { ctx, page } = await open(browser);
    await page.getByLabel('Поиск по сферам и проектам').fill('zzz');
    await page.waitForTimeout(500);
    out.searchNoMatch = {
      url: page.url(),
      inputs: await page.locator('input').count(),
      emptyText: await page.getByText('Ничего не найдено').count(),
      active: await page.evaluate(() => document.activeElement.tagName),
    };
    await page.screenshot({ path: `${OUT}/new-search-no-match.png` });
    await ctx.close();
  }
  // B. семантика: роли, grid, aria-controls
  {
    const { ctx, page } = await open(browser);
    out.semantics = await page.evaluate(() => {
      const table = document.querySelector('[role="table"]');
      const tree = document.querySelector('[role="tree"], [role="treeitem"]');
      const toggles = Array.from(document.querySelectorAll('button[aria-expanded]')).map((b) => ({
        name: b.textContent.trim().slice(0, 40),
        controls: b.getAttribute('aria-controls'),
        targetExists: b.getAttribute('aria-controls') ? Boolean(document.getElementById(b.getAttribute('aria-controls'))) : null,
      }));
      return {
        tables: document.querySelectorAll('[role="table"]').length,
        rows: table ? table.querySelectorAll('[role="row"]').length : 0,
        cells: table ? table.querySelectorAll('[role="cell"],[role="gridcell"]').length : 0,
        treeRoles: Boolean(tree),
        roleList: document.querySelectorAll('[role="list"],[role="tree"],[role="table"]').length,
        toggles,
        headerX: Array.from(document.querySelectorAll('[role="columnheader"]')).map((h) => ({ t: h.textContent.trim(), x: Math.round(h.getBoundingClientRect().x) })),
        badgeX: Array.from(document.querySelectorAll('.ant-badge')).map((b) => ({ t: b.textContent.trim(), x: Math.round(b.getBoundingClientRect().x) })),
        firstRowStartX: (() => { const r = document.querySelector('[id^="dataset-"]'); return r ? Math.round(r.getBoundingClientRect().x) : null; })(),
      };
    });
    await ctx.close();
  }
  // C. axe после сворачивания групп (aria-controls на несуществующем id)
  {
    const { ctx, page } = await open(browser);
    await page.getByRole('button', { name: /Здоровье/ }).click();
    await page.waitForTimeout(300);
    const afterOne = await page.evaluate(() => Array.from(document.querySelectorAll('button[aria-expanded]')).map((b) => ({ n: b.textContent.trim().slice(0, 30), c: b.getAttribute('aria-controls'), exists: document.getElementById(b.getAttribute('aria-controls')) !== null })));
    const r1 = await new AxeBuilder({ page }).analyze();
    out.axeCollapsed = {
      afterOne,
      violations: r1.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target.join(' ')) })),
    };
    await page.screenshot({ path: `${OUT}/new-collapsed.png` });
    await ctx.close();
  }
  // D. сворачивание во время поиска
  {
    const { ctx, page } = await open(browser);
    await page.getByLabel('Поиск по сферам и проектам').fill('Атлас');
    await page.waitForTimeout(400);
    const before = await page.getByRole('button', { name: /Работа/ }).getAttribute('aria-expanded');
    await page.getByRole('button', { name: /Работа/ }).click();
    await page.waitForTimeout(400);
    out.toggleDuringSearch = {
      before,
      after: await page.getByRole('button', { name: /Работа/ }).getAttribute('aria-expanded'),
      localStorage: await page.evaluate(() => window.localStorage.getItem('atlas.projects.collapsed')),
      atlasVisible: await page.getByRole('link', { name: 'Атлас' }).isVisible(),
    };
    await ctx.close();
  }
  // E. всё скрыто фильтром: фокус и поиск
  {
    const { ctx, page } = await open(browser, '/projects?status=idea,planned,active,paused,done,archived&statusMode=hide');
    await page.getByText('Всё скрыто фильтром').waitFor();
    out.allHidden = {
      searchInputs: await page.locator('input').count(),
      reset: await page.getByRole('button', { name: 'Сбросить фильтр' }).count(),
      active: await page.evaluate(() => document.activeElement.tagName),
    };
    await ctx.close();
  }
  // F. выравнивание шапки и ячеек на новом билде
  {
    const { ctx, page } = await open(browser);
    out.align = await page.evaluate(() => {
      const hs = Array.from(document.querySelectorAll('[role="columnheader"]')).map((h) => ({ t: h.textContent.trim(), x: Math.round(h.getBoundingClientRect().x), w: Math.round(h.getBoundingClientRect().width) }));
      const badge = document.querySelector('.ant-badge');
      const progress = document.querySelector('.ant-progress');
      const due = document.querySelector('[id^="dataset-"] > div:first-child');
      const row = document.querySelector('[id^="dataset-"] > div:nth-child(2)');
      const cells = row ? Array.from(row.children).map((c) => ({ x: Math.round(c.getBoundingClientRect().x), w: Math.round(c.getBoundingClientRect().width) })) : [];
      return { hs, badgeX: badge ? Math.round(badge.getBoundingClientRect().x) : null, progressX: progress ? Math.round(progress.getBoundingClientRect().x) : null, dueRow: due ? Math.round(due.getBoundingClientRect().x) : null, cells };
    });
    await ctx.close();
  }
  // G. прогресс: отменённая задача в знаменателе
  {
    const { ctx, page } = await open(browser);
    out.progress = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('[id^="dataset-"] > div:nth-child(2) > div')).map((r) => r.textContent.trim());
      return rows;
    });
    await ctx.close();
  }
} catch (e) {
  out.error = String(e);
}
console.log(JSON.stringify(out, null, 2));
await browser.close();
