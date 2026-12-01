import { chromium } from 'file:///X:/devkit_projects/projects/atlas/repo/atlas/web/node_modules/@playwright/test/index.mjs';

const doc = (over) => ({
  id: 1,
  owner_id: '1',
  sphere_id: null,
  project_id: null,
  task_id: null,
  person_id: null,
  title: 'file',
  source_type: 'file',
  sha256: null,
  mime: 'text/markdown',
  size_bytes: 1200,
  pages: null,
  storage: 'local',
  storage_ref: null,
  annotation: null,
  doc_class: 'note',
  tags: [],
  entities: {},
  status: 'ready',
  error: null,
  created_at: '2026-11-28T10:00:00',
  updated_at: '2026-11-28T10:00:00',
  ...over,
});

const docs = [
  doc({ id: 10, sphere_id: 1, project_id: 1, task_id: 1, title: 'task-image.png', mime: 'image/png', status: 'ready' }),
  doc({ id: 11, sphere_id: 1, project_id: 1, title: 'project-contract.pdf', mime: 'application/pdf', status: 'needs_review' }),
  doc({ id: 12, sphere_id: 1, title: 'sphere-notes.md' }),
  doc({ id: 13, person_id: 1, title: 'person-photo.jpg', mime: 'image/jpeg' }),
  doc({ id: 14, title: 'unlinked-report.pdf', mime: 'application/pdf' }),
  doc({ id: 15, sphere_id: 2, task_id: 2, title: 'sphere-task.md' }),
];

const tasks = [
  { id: 1, title: 'Tree task', status: 'doing', priority: 'medium', tags: [], project_id: 1, sphere_id: 1, created_at: '2026-11-01T00:00:00', updated_at: '2026-11-01T00:00:00' },
  { id: 2, title: 'Sphere task', status: 'todo', priority: 'low', tags: [], project_id: null, sphere_id: 2, created_at: '2026-11-01T00:00:00', updated_at: '2026-11-01T00:00:00' },
];

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, serviceWorkers: 'block' });
const page = await context.newPage();
const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
page.on('pageerror', (e) => errors.push(String(e)));

await page.route((url) => url.pathname.startsWith('/api/'), async (route) => {
  const request = route.request();
  const path = new URL(request.url()).pathname;
  if (path === '/api/me') return route.fulfill({ json: { id: 1, username: 'demo', is_owner: true } });
  if (path === '/api/profile') return route.fulfill({ json: { data: { onboarding_done: true }, summary: null, updated_at: null } });
  if (path === '/api/notifications') return route.fulfill({ json: { items: [], unread_count: 0 } });
  if (path === '/api/jobs') return route.fulfill({ json: [] });
  if (path === '/api/spheres') return route.fulfill({ json: [{ id: 1, name: 'Work', color: '#5b8def' }, { id: 2, name: 'Health', color: '#3fa66b' }] });
  if (path === '/api/projects') return route.fulfill({ json: [{ id: 1, name: 'Redesign', sphere_id: 1, status: 'active' }, { id: 2, name: 'Run', sphere_id: 2, status: 'active' }] });
  if (path === '/api/people') return route.fulfill({ json: [{ id: 1, name: 'Alice', contacts: {}, tags: [] }] });
  if (path === '/api/tasks') return route.fulfill({ json: tasks });
  if (path === '/api/documents') return route.fulfill({ json: docs });
  const single = /^\/api\/documents\/(\d+)$/.exec(path);
  if (single) return route.fulfill({ json: docs.find((d) => d.id === Number(single[1])) ?? docs[0] });
  if (/^\/api\/documents\/\d+\/content$/.test(path)) return route.fulfill({ json: '# Title\n\nText preview.' });
  if (/^\/api\/documents\/\d+\/file$/.test(path)) return route.fulfill({ body: Buffer.from('x'), contentType: 'application/octet-stream' });
  return route.fulfill({ json: {} });
});

await page.goto('http://127.0.0.1:8100/files', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.screenshot({ path: 'X:/devkit_projects/projects/atlas/.tmp/files-tree.png', fullPage: true });

const text = await page.locator('body').innerText();
const checks = {
  sphereWork: text.includes('Work'),
  projectRedesign: text.includes('Redesign'),
  taskTree: text.includes('Tree task'),
  sphereTask: text.includes('Sphere task'),
  peopleBranch: text.includes('Люди'),
  personAlice: text.includes('Alice'),
  unlinked: text.includes('Без привязки'),
  filtersTask: text.includes('Задача'),
};

console.log(JSON.stringify(checks));
console.log('errors:', JSON.stringify(errors));
await browser.close();
