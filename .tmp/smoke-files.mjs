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
  title: 'Р¤Р°Р№Р»',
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
  doc({
    id: 10,
    sphere_id: 1,
    project_id: 1,
    title: 'РЎРєСЂРёРЅС€РѕС‚ РёРЅС‚РµСЂС„РµР№СЃР°.png',
    mime: 'image/png',
    size_bytes: 240000,
    annotation: 'РњР°РєРµС‚ СЃС‚СЂР°РЅРёС†С‹ С„Р°Р№Р»РѕРІ',
  }),
  doc({
    id: 11,
    sphere_id: 1,
    title: 'Р”РѕРіРѕРІРѕСЂ Р°СЂРµРЅРґС‹.pdf',
    mime: 'application/pdf',
    size_bytes: 780000,
    status: 'needs_review',
  }),
  doc({
    id: 12,
    sphere_id: 2,
    project_id: 2,
    title: 'Р—Р°РјРµС‚РєРё РїРѕ РїСЂРѕРµРєС‚Сѓ',
    annotation: 'РџР»Р°РЅ Рё СЃСЃС‹Р»РєРё',
  }),
  doc({
    id: 13,
    person_id: 1,
    title: 'Р¤РѕС‚Рѕ СЃРѕ РІСЃС‚СЂРµС‡Рё.jpg',
    mime: 'image/jpeg',
    size_bytes: 320000,
  }),
  doc({ id: 14, title: 'РћС‚С‡С‘С‚ Р·Р° РЅРµРґРµР»СЋ.pdf', mime: 'application/pdf' }),
];

const spheres = [
  { id: 1, name: 'Р Р°Р±РѕС‚Р°', color: '#5b8def' },
  { id: 2, name: 'Р—РґРѕСЂРѕРІСЊРµ', color: '#3fa66b' },
];
const projects = [
  { id: 1, name: 'Р РµРґРёР·Р°Р№РЅ', sphere_id: 1, status: 'active' },
  { id: 2, name: 'Р‘РµРі', sphere_id: 2, status: 'active' },
];
const people = [{ id: 1, name: 'РђР»РёСЃР°', contacts: {}, tags: [] }];

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  serviceWorkers: 'block',
});
const page = await context.newPage();
const errors = [];
page.on('console', (message) => {
  if (message.type() === 'error') {
    errors.push(message.text());
  }
});
page.on('pageerror', (error) => errors.push(String(error)));

await page.route('**/sw.js', (route) =>
  route.fulfill({ body: '', contentType: 'application/javascript' }),
);
await page.route(
  (url) => url.pathname.startsWith('/api/'),
  async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path === '/api/me') {
      return route.fulfill({ json: { id: 1, username: 'demo', is_owner: true } });
    }
    if (path === '/api/profile') {
      return route.fulfill({
        json: { data: { onboarding_done: true }, summary: null, updated_at: null },
      });
    }
    if (path === '/api/notifications') {
      return route.fulfill({ json: { items: [], unread_count: 0 } });
    }
    if (path === '/api/jobs') {
      return route.fulfill({ json: [] });
    }
    if (path === '/api/spheres') {
      return route.fulfill({ json: spheres });
    }
    if (path === '/api/projects') {
      return route.fulfill({ json: projects });
    }
    if (path === '/api/people') {
      return route.fulfill({ json: people });
    }
    if (path === '/api/documents') {
      return route.fulfill({ json: docs });
    }
    const single = /^\/api\/documents\/(\d+)$/.exec(path);
    if (single) {
      return route.fulfill({ json: docs.find((item) => item.id === Number(single[1])) ?? docs[0] });
    }
    if (/^\/api\/documents\/\d+\/content$/.test(path)) {
      return route.fulfill({ json: '# Р—Р°РіРѕР»РѕРІРѕРє\n\nРўРµРєСЃС‚ РґРѕРєСѓРјРµРЅС‚Р° РґР»СЏ РїСЂРѕСЃРјРѕС‚СЂР°.' });
    }
    if (/^\/api\/documents\/\d+\/file$/.test(path)) {
      const isPdf = !new URL(request.url()).searchParams.has('inline');
      return route.fulfill({
        body: isPdf ? pdf : png,
        contentType: isPdf ? 'application/pdf' : 'image/png',
      });
    }
    return route.fulfill({ json: {} });
  },
);

await page.goto('http://127.0.0.1:8100/files', { waitUntil: 'networkidle' });
await page.screenshot({ path: 'X:/devkit_projects/projects/atlas/.tmp/files-list.png', fullPage: true });

const pdfRow = page.getByRole('button', { name: 'Р”РѕРіРѕРІРѕСЂ Р°СЂРµРЅРґС‹.pdf' });
await pdfRow.click();
await page.getByRole('dialog').waitFor();
await page.waitForTimeout(500);
await page.screenshot({ path: 'X:/devkit_projects/projects/atlas/.tmp/files-pdf.png' });
await page.getByRole('button', { name: 'Р—Р°РєСЂС‹С‚СЊ' }).click();

const imageRow = page.getByRole('button', { name: 'РЎРєСЂРёРЅС€РѕС‚ РёРЅС‚РµСЂС„РµР№СЃР°.png' });
await imageRow.click();
await page.getByRole('dialog').waitFor();
await page.waitForTimeout(300);
await page.screenshot({ path: 'X:/devkit_projects/projects/atlas/.tmp/files-image.png' });

console.log('errors:', JSON.stringify(errors, null, 2));
await browser.close();

