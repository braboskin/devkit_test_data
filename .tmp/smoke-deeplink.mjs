import { chromium } from 'file:///X:/devkit_projects/projects/atlas/repo/atlas/web/node_modules/@playwright/test/index.mjs';

const doc = {
  id: 11,
  owner_id: '1',
  sphere_id: 1,
  project_id: null,
  person_id: null,
  title: 'contract.pdf',
  source_type: 'file',
  sha256: null,
  mime: 'application/pdf',
  size_bytes: 780000,
  pages: null,
  storage: 'local',
  storage_ref: null,
  annotation: null,
  doc_class: 'document',
  tags: [],
  entities: {},
  status: 'ready',
  error: null,
  created_at: '2026-11-28T10:00:00',
  updated_at: '2026-11-28T10:00:00',
};

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
const page = await context.newPage();
const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
page.on('pageerror', (e) => errors.push(String(e)));

await page.route((url) => url.pathname.startsWith('/api/'), async (route) => {
  const path = new URL(route.request().url()).pathname;
  if (path === '/api/me') return route.fulfill({ json: { id: 1, username: 'demo', is_owner: true } });
  if (path === '/api/profile') return route.fulfill({ json: { data: { onboarding_done: true }, summary: null, updated_at: null } });
  if (path === '/api/notifications') return route.fulfill({ json: { items: [], unread_count: 0 } });
  if (path === '/api/jobs') return route.fulfill({ json: [] });
  if (path === '/api/spheres') return route.fulfill({ json: [{ id: 1, name: 'Work', color: '#5b8def' }] });
  if (path === '/api/projects') return route.fulfill({ json: [] });
  if (path === '/api/people') return route.fulfill({ json: [] });
  if (path === '/api/documents') return route.fulfill({ json: [doc] });
  if (path === '/api/documents/11') return route.fulfill({ json: doc });
  if (path === '/api/documents/11/file') return route.fulfill({ body: Buffer.from('%PDF-1.4\n%%EOF'), contentType: 'application/pdf' });
  return route.fulfill({ json: {} });
});

await page.goto('http://127.0.0.1:8100/files/11', { waitUntil: 'networkidle' });
await page.getByRole('dialog').waitFor();
await page.waitForTimeout(300);
const title = await page.getByRole('dialog').innerText();
await page.screenshot({ path: 'X:/devkit_projects/projects/atlas/.tmp/files-deeplink.png' });
console.log('dialogHasTitle=', title.includes('contract.pdf'));
console.log('errors:', JSON.stringify(errors));
await browser.close();
