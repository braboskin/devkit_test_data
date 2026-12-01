import { chromium } from 'file:///X:/devkit_projects/projects/atlas/repo/atlas/web/node_modules/@playwright/test/index.mjs';

const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);
const pdf = Buffer.from(
  '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF',
);

const doc = (over) => ({
  id: 1,
  owner_id: '1',
  sphere_id: null,
  project_id: null,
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
  doc({ id: 10, sphere_id: 1, project_id: 1, title: 'screen.png', mime: 'image/png', annotation: 'layout' }),
  doc({ id: 11, sphere_id: 1, title: 'contract.pdf', mime: 'application/pdf', status: 'needs_review' }),
  doc({ id: 12, sphere_id: 2, project_id: 2, title: 'notes.md' }),
  doc({ id: 13, person_id: 1, title: 'photo.jpg', mime: 'image/jpeg' }),
  doc({ id: 14, title: 'report.pdf', mime: 'application/pdf' }),
];

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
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
  if (path === '/api/documents') return route.fulfill({ json: docs });
  const single = /^\/api\/documents\/(\d+)$/.exec(path);
  if (single) return route.fulfill({ json: docs.find((d) => d.id === Number(single[1])) ?? docs[0] });
  if (/^\/api\/documents\/\d+\/content$/.test(path)) return route.fulfill({ json: '# Title\n\nText preview.' });
  if (/^\/api\/documents\/\d+\/file$/.test(path)) {
    const isPdf = !new URL(request.url()).searchParams.has('inline');
    return route.fulfill({ body: isPdf ? pdf : png, contentType: isPdf ? 'application/pdf' : 'image/png' });
  }
  return route.fulfill({ json: {} });
});

await page.goto('http://127.0.0.1:8100/files', { waitUntil: 'networkidle' });
await page.screenshot({ path: 'X:/devkit_projects/projects/atlas/.tmp/files-list.png', fullPage: true });

let summary = [];
summary.push('rows=' + (await page.locator('button', { hasText: 'contract.pdf' }).count()));

await page.getByRole('button', { name: 'contract.pdf' }).click();
await page.getByRole('dialog').waitFor();
await page.waitForTimeout(400);
summary.push('pdfDialog=' + (await page.getByRole('dialog').count()));
summary.push('downloadButtons=' + (await page.getByRole('button', { name: 'Скачать' }).count()));
await page.keyboard.press('Escape');
await page.waitForTimeout(300);

await page.getByRole('button', { name: 'notes.md' }).click();
await page.getByRole('dialog').waitFor();
await page.waitForTimeout(300);
summary.push('textPreview=' + (await page.getByText('Text preview.').count()));
await page.keyboard.press('Escape');
await page.waitForTimeout(300);

await page.getByRole('button', { name: 'screen.png' }).first().click();
await page.getByRole('dialog').waitFor();
await page.waitForTimeout(300);
await page.screenshot({ path: 'X:/devkit_projects/projects/atlas/.tmp/files-image.png' });
summary.push('lightboxCounter=' + (await page.getByText('1 / 2').count()));

console.log(summary.join(' '));
console.log('errors:', JSON.stringify(errors, null, 2));
await browser.close();
