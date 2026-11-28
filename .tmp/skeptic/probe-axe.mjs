import { chromium } from 'file:///X:/devkit_projects/projects/atlas/repo/atlas/web/node_modules/@playwright/test/index.mjs';
import AxeBuilder from 'file:///X:/devkit_projects/projects/atlas/repo/atlas/web/node_modules/@axe-core/playwright/dist/index.mjs';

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
for (const mode of ['dark', 'light']) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await mock(page);
  await page.addInitScript((m) => {
    window.localStorage.setItem('atlas.theme', JSON.stringify({ mode: m, accent: '#334155', effects: true, background: 'none' }));
  }, mode);
  await page.goto(BASE + '/projects');
  await page.getByRole('region', { name: 'Проекты по сферам' }).waitFor();
  await page.waitForTimeout(300);
  const r = await new AxeBuilder({ page }).analyze();
  console.log(mode, JSON.stringify(r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target.join(' ')) }))));
  await page.screenshot({ path: `${OUT}/new-${mode}.png` });
  // с открытым фильтром
  await page.getByRole('button', { name: 'Фильтр: Статус' }).click();
  await page.waitForTimeout(300);
  const r2 = await new AxeBuilder({ page }).analyze();
  console.log(mode + '+filter', JSON.stringify(r2.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target.join(' ')) }))));
  await ctx.close();
}
// 390 axe (фильтр закрыт и открыт)
const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 } });
const p2 = await ctx2.newPage();
await mock(p2);
await p2.goto(BASE + '/projects');
await p2.getByRole('region', { name: 'Проекты по сферам' }).waitFor();
let r3 = await new AxeBuilder({ page: p2 }).analyze();
console.log('390', JSON.stringify(r3.violations.map((v) => ({ id: v.id, impact: v.impact }))));
const b = await p2.getByRole('button', { name: 'Фильтр: Статус' }).boundingBox();
await p2.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
await p2.waitForTimeout(400);
r3 = await new AxeBuilder({ page: p2 }).analyze();
console.log('390+filter', JSON.stringify(r3.violations.map((v) => ({ id: v.id, impact: v.impact }))));
await ctx2.close();
await browser.close();
