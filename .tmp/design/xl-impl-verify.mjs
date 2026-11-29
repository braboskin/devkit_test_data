import { createRequire } from 'node:module';
import fs from 'node:fs';

const require = createRequire(
  'X:/devkit_projects/projects/atlas/repo/atlas/web/package.json',
);
const { chromium } = require('@playwright/test');

const BASE = 'http://127.0.0.1:4173';
const OUT = 'X:/devkit_projects/projects/atlas/.tmp/design/out';

const SPHERES = [
  { id: 1, name: 'Здоровье', color: '#34d399', description: null },
];
const PROJECT = {
  id: 1,
  name: 'Здоровье',
  sphere_id: 1,
  status: 'active',
  due_at: '2026-12-15',
  description: 'Личный проект',
  start_at: null,
};
const SUMMARY = { tasks: 6, tasks_done: 1, people: 2, documents: 3 };
const TASKS = [
  {
    id: 12,
    title: 'Сдать общий анализ крови',
    description: 'Утром натощак',
    status: 'todo',
    priority: 'high',
    start_at: '2026-11-18T09:00:00',
    due_at: '2026-11-23T18:00:00',
    progress: 60,
    rrule: null,
    tags: ['анализы'],
    project_id: 1,
    sphere_id: 1,
    parent_id: null,
    created_at: '2026-11-10T10:00:00',
    updated_at: '2026-11-22T10:00:00',
  },
  {
    id: 13,
    title: 'ЭКГ и УЗИ',
    description: 'ЭКГ и УЗИ щитовидной железы',
    status: 'todo',
    priority: 'medium',
    start_at: '2026-11-20T09:00:00',
    due_at: '2026-11-25T12:00:00',
    progress: 20,
    rrule: null,
    tags: ['обследование'],
    project_id: 1,
    sphere_id: 1,
    parent_id: null,
    created_at: '2026-11-10T10:00:00',
    updated_at: '2026-11-21T10:00:00',
  },
  {
    id: 14,
    title: 'Записаться к эндокринологу',
    description: null,
    status: 'todo',
    priority: 'medium',
    start_at: null,
    due_at: '2026-11-27T10:00:00',
    progress: 0,
    rrule: null,
    tags: [],
    project_id: 1,
    sphere_id: 1,
    parent_id: 12,
    created_at: '2026-11-12T10:00:00',
    updated_at: '2026-11-12T10:00:00',
  },
  {
    id: 15,
    title: 'Стоматолог',
    description: null,
    status: 'doing',
    priority: 'low',
    start_at: '2026-11-26T09:00:00',
    due_at: '2026-11-29T09:30:00',
    progress: 40,
    rrule: 'FREQ=MONTHLY;BYMONTHDAY=1',
    tags: ['визит'],
    project_id: 1,
    sphere_id: 1,
    parent_id: null,
    created_at: '2026-11-14T10:00:00',
    updated_at: '2026-11-26T10:00:00',
  },
  {
    id: 16,
    title: 'Окулист',
    description: null,
    status: 'done',
    priority: 'high',
    start_at: '2026-11-01T09:00:00',
    due_at: '2026-11-30T10:00:00',
    progress: 100,
    rrule: null,
    tags: ['визит'],
    project_id: 1,
    sphere_id: 1,
    parent_id: null,
    created_at: '2026-11-01T10:00:00',
    updated_at: '2026-11-30T10:00:00',
  },
  {
    id: 17,
    title: 'Обсудить результаты с врачом',
    description: null,
    status: 'cancelled',
    priority: 'medium',
    start_at: null,
    due_at: '2026-12-03T10:00:00',
    progress: 0,
    rrule: null,
    tags: [],
    project_id: 1,
    sphere_id: 1,
    parent_id: 12,
    created_at: '2026-11-20T10:00:00',
    updated_at: '2026-11-24T10:00:00',
  },
];
const PEOPLE = [
  { task_id: 12, person_id: 1, name: 'Алиса', role: 'ответственный' },
  { task_id: 13, person_id: 1, name: 'Алиса', role: 'ответственный' },
  { task_id: 13, person_id: 2, name: 'Борис', role: 'участник' },
  { task_id: 15, person_id: 2, name: 'Борис', role: 'участник' },
];
const DEPENDENCIES = [
  { source: 12, target: 13 },
  { source: 13, target: 14 },
];
const TASK_CARD = {
  ...TASKS[1],
  subtasks: [TASKS[2]],
  blocked_by: [{ id: 12, title: TASKS[0].title, status: 'todo' }],
  people: PEOPLE.filter((link) => link.task_id === 13).map((link) => ({
    person_id: link.person_id,
    name: link.name,
    role: link.role,
  })),
};
const PERSON_LIST = [
  {
    id: 1,
    name: 'Алиса',
    contacts: {},
    tags: [],
    notes: null,
    relation: null,
    photo_ref: null,
  },
  {
    id: 2,
    name: 'Борис',
    contacts: {},
    tags: [],
    notes: null,
    relation: null,
    photo_ref: null,
  },
];

const MOCKS = {
  '/api/me': { id: 1, username: 'demo', is_owner: true },
  '/api/profile': { data: { onboarding_done: true }, summary: null, updated_at: null },
  '/api/notifications': { items: [], unread_count: 0 },
  '/api/spheres': SPHERES,
  '/api/projects': [PROJECT],
  '/api/projects/1': PROJECT,
  '/api/projects/1/summary': SUMMARY,
  '/api/tasks/dependencies': DEPENDENCIES,
  '/api/tasks/people': PEOPLE,
  '/api/tasks': TASKS,
  '/api/tasks/13': TASK_CARD,
  '/api/people': PERSON_LIST,
  '/api/events': [],
  '/api/documents': [],
  '/api/chats': [],
  '/api/agents': [],
  '/api/jobs': [],
  '/api/settings/llm': { configured: true, base_url: null, model: 'deepseek-chat', masked: 'sk-…' },
  '/api/settings/llm/models': { models: [], detail: null },
  '/api/settings/yadisk': { configured: false, masked: null },
  '/api/settings/yadisk/config': { oauth_configured: false },
  '/api/settings/notifications': { reminders: true, quiet_start: null, quiet_end: null, max_push: 10 },
  '/api/settings/push-subscription': { configured: false },
};

async function shot(browser, { width, height, url, path, scroll = 0 }) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1.5,
  });
  await context.addInitScript(() => {
    window.localStorage.setItem(
      'atlas.theme',
      JSON.stringify({ mode: 'dark', accent: '#334155', effects: true, background: 'none' }),
    );
  });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  await page.route(
    (u) => u.pathname.startsWith('/api/'),
    async (route) => {
      const requestUrl = new URL(route.request().url());
      const key = requestUrl.pathname;
      const body = MOCKS[key] ?? [];
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });
    },
  );
  await page.goto(`${BASE}${url}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  const decoration = await page.evaluate(() => {
    const link = document.querySelector('[aria-label="Задачи проекта"] a');
    if (!link) return null;
    const style = getComputedStyle(link);
    return {
      line: style.textDecorationLine,
      className: link.className,
      color: style.color,
    };
  });
  console.log('LINK', JSON.stringify(decoration));
  if (scroll > 0) {
    await page
      .locator('[aria-label="Задачи проекта"] section')
      .first()
      .evaluate((el, left) => {
        el.scrollLeft = left;
      }, scroll);
    await page.waitForTimeout(250);
  }
  await page.screenshot({ path });
  console.log(path, 'errors:', JSON.stringify(errors.slice(0, 8)));
  await context.close();
}

async function debugBoard(browser) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1200 },
    deviceScaleFactor: 1,
  });
  await context.addInitScript(() => {
    window.localStorage.setItem(
      'atlas.theme',
      JSON.stringify({
        mode: 'dark',
        accent: '#334155',
        effects: true,
        background: 'none',
      }),
    );
  });
  const page = await context.newPage();
  await page.route(
    (u) => u.pathname.startsWith('/api/'),
    async (route) => {
      const requestUrl = new URL(route.request().url());
      const body = MOCKS[requestUrl.pathname] ?? [];
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });
    },
  );
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${BASE}/projects/1`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.getByRole('tab', { name: 'Доска' }).click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/impl-board.png`, fullPage: true });
  await page
    .locator('[aria-label^="Фильтр:"]')
    .first()
    .screenshot({ path: `${OUT}/board-filter-button.png` });
  await page
    .locator('[aria-label^="Фильтр:"]')
    .first()
    .click();
  await page.waitForTimeout(300);
  await page.screenshot({
    path: `${OUT}/impl-board-filter.png`,
    fullPage: true,
  });
  await page
    .locator('[aria-label^="Сортировка:"]')
    .first()
    .click();
  await page.waitForTimeout(300);
  await page.screenshot({
    path: `${OUT}/impl-board-sort.png`,
    fullPage: true,
  });
  const buttons = await page.evaluate(() =>
    [...document.querySelectorAll('[aria-label^="Фильтр:"], [aria-label^="Сортировка:"]')]
      .slice(0, 2)
      .map((button) => {
        const style = getComputedStyle(button);
        return {
          label: button.getAttribute('aria-label'),
          html: button.innerHTML,
          color: style.color,
          background: style.backgroundColor,
        };
      }),
  );
  console.log('BOARD', JSON.stringify({ errors, buttons }));
  await context.close();
}

async function debugGantt(browser) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1200 },
    deviceScaleFactor: 1,
  });
  await context.addInitScript(() => {
    window.localStorage.setItem(
      'atlas.theme',
      JSON.stringify({
        mode: 'dark',
        accent: '#334155',
        effects: true,
        background: 'none',
      }),
    );
  });
  const page = await context.newPage();
  await page.route(
    (u) => u.pathname.startsWith('/api/'),
    async (route) => {
      const requestUrl = new URL(route.request().url());
      let body = MOCKS[requestUrl.pathname] ?? [];
      if (requestUrl.pathname === '/api/projects/1/tasks') {
        const baseTasks = body;
        body = [...baseTasks];
        for (let copy = 1; copy <= 4; copy += 1) {
          body.push(
            ...baseTasks.map((task) => ({
              ...task,
              id: task.id + copy * 100,
              title: `${task.title} ${copy + 1}`,
            })),
          );
        }
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });
    },
  );
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${BASE}/projects/1`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.getByRole('tab', { name: 'Гант' }).click();
  await page.waitForTimeout(1500);
  const header = await page.locator('.ui-gantt').innerText().catch(() => '');
  const groupLabel = page.getByText('Группировка', { exact: true });
  const groupCount = await groupLabel.count();
  const groupBox =
    groupCount > 0 ? await groupLabel.first().boundingBox() : null;
  const rowPath = await page
    .locator('.ui-gantt')
    .getByText('Сдать общий анализ крови')
    .first()
    .evaluate((el) => {
      const path = [];
      let node = el;
      for (let i = 0; i < 7 && node; i += 1) {
        path.push({
          tag: node.tagName,
          cls: node.className,
          attrs: [...node.attributes].map((a) => [a.name, a.value]),
        });
        node = node.parentElement;
      }
      return path;
    })
    .catch(() => null);
  const client = await context.newCDPSession(page);
  const shot = await client.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
  });
  fs.writeFileSync(`${OUT}/impl-gantt.png`, Buffer.from(shot.data, 'base64'));
  await page.locator('.ant-select').last().click();
  await page.waitForTimeout(250);
  await page
    .locator('.ant-select-item-option')
    .filter({ hasText: 'По статусу' })
    .click()
    .catch(() => {});
  await page.waitForTimeout(800);
  const grouped = await page.locator('.ui-gantt').innerText().catch(() => '');
  const storedGroup = await page.evaluate(() =>
    window.localStorage.getItem('atlas.gantt.group.project-1'),
  );
  const groupedClient = await context.newCDPSession(page);
  const groupedShot = await groupedClient.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
  });
  fs.writeFileSync(
    `${OUT}/impl-gantt-grouped.png`,
    Buffer.from(groupedShot.data, 'base64'),
  );
  await page
    .getByRole('button', { name: 'Свернуть группу' })
    .first()
    .click()
    .catch(() => {});
  await page.waitForTimeout(600);
  const collapsedText = await page
    .locator('.ui-gantt')
    .innerText()
    .catch(() => '');
  const collapsedClient = await context.newCDPSession(page);
  const collapsedShot = await collapsedClient.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
  });
  fs.writeFileSync(
    `${OUT}/impl-gantt-collapsed.png`,
    Buffer.from(collapsedShot.data, 'base64'),
  );
  const metrics = await page.evaluate(() => {
    const gantt = document.querySelector('.ui-gantt');
    return {
      doc: document.documentElement.scrollHeight,
      win: window.innerHeight,
      gantt: gantt
        ? {
            scroll: gantt.scrollHeight,
            client: gantt.clientHeight,
            overflow: getComputedStyle(gantt).overflowY,
          }
        : null,
    };
  });
  const searchInput = page.getByPlaceholder('Поиск по задачам');
  await searchInput.fill('ЭКГ').catch(() => {});
  await page.waitForTimeout(700);
  const searched = await page.locator('.ui-gantt').innerText().catch(() => '');
  await page
    .locator('.ui-gantt')
    .getByText('ЭКГ и УЗИ')
    .first()
    .click()
    .catch(() => {});
  await page.waitForTimeout(700);
  console.log(
    'GANTT',
    JSON.stringify({
      errors,
      header: header.slice(0, 300),
      groupCount,
      groupBox,
      rowPath,
      grouped: grouped.slice(0, 260),
      storedGroup,
      collapsed: collapsedText.slice(0, 260),
      searched: searched.slice(0, 260),
      metrics,
      url: page.url(),
    }),
  );
  await context.close();
}

async function debugTablet(browser) {
  const context = await browser.newContext({
    viewport: { width: 647, height: 1132 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  await context.addInitScript(() => {
    window.localStorage.setItem(
      'atlas.theme',
      JSON.stringify({
        mode: 'dark',
        accent: '#334155',
        effects: true,
        background: 'none',
      }),
    );
  });
  const page = await context.newPage();
  await page.route(
    (u) => u.pathname.startsWith('/api/'),
    async (route) => {
      const requestUrl = new URL(route.request().url());
      const body = MOCKS[requestUrl.pathname] ?? [];
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });
    },
  );
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${BASE}/projects/1`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.getByRole('tab', { name: 'Гант' }).click();
  await page.waitForTimeout(1200);
  const cdp = await context.newCDPSession(page);
  const shot = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
  });
  fs.writeFileSync(
    `${OUT}/impl-gantt-tablet.png`,
    Buffer.from(shot.data, 'base64'),
  );
  console.log('TABLET', JSON.stringify({ errors }));
  await context.close();
}

async function debugMobile(browser) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  await context.addInitScript(() => {
    window.localStorage.setItem(
      'atlas.theme',
      JSON.stringify({
        mode: 'dark',
        accent: '#334155',
        effects: true,
        background: 'none',
      }),
    );
  });
  const page = await context.newPage();
  await page.route(
    (u) => u.pathname.startsWith('/api/'),
    async (route) => {
      const requestUrl = new URL(route.request().url());
      const body = MOCKS[requestUrl.pathname] ?? [];
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });
    },
  );
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`${BASE}/projects/1`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  const cdp = await context.newCDPSession(page);
  const listShot = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
  });
  fs.writeFileSync(
    `${OUT}/impl-list-mobile.png`,
    Buffer.from(listShot.data, 'base64'),
  );
  await page.getByRole('tab', { name: 'Доска' }).click();
  await page.waitForTimeout(1000);
  const boardShot = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
  });
  fs.writeFileSync(
    `${OUT}/impl-board-mobile.png`,
    Buffer.from(boardShot.data, 'base64'),
  );
  await page.getByRole('tab', { name: 'Гант' }).click();
  await page.waitForTimeout(1200);
  const ganttShot = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
  });
  fs.writeFileSync(
    `${OUT}/impl-gantt-mobile.png`,
    Buffer.from(ganttShot.data, 'base64'),
  );
  const metrics = await page.evaluate(() => {
    const gantt = document.querySelector('.ui-gantt');
    return {
      docW: document.documentElement.scrollWidth,
      winW: window.innerWidth,
      docH: document.documentElement.scrollHeight,
      winH: window.innerHeight,
      gantt: gantt
        ? {
            scrollW: gantt.scrollWidth,
            clientW: gantt.clientWidth,
            scrollH: gantt.scrollHeight,
            clientH: gantt.clientHeight,
            overflow: getComputedStyle(gantt).overflow,
          }
        : null,
    };
  });
  console.log('MOBILE', JSON.stringify({ errors, metrics }));
  await context.close();
}

async function debugFilter(browser) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await context.addInitScript(() => {
    window.localStorage.setItem(
      'atlas.theme',
      JSON.stringify({
        mode: 'dark',
        accent: '#334155',
        effects: true,
        background: 'none',
      }),
    );
  });
  await page.route(
    (u) => u.pathname.startsWith('/api/'),
    async (route) => {
      const requestUrl = new URL(route.request().url());
      const body = MOCKS[requestUrl.pathname] ?? [];
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });
    },
  );
  await page.goto(`${BASE}/projects/1`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Фильтр: Приоритет' }).click();
  await page.waitForTimeout(400);
  const info = await page.evaluate(() => {
    const pop = document.querySelector('.ant-popover');
    if (!pop) return null;
    const parts = [pop, ...pop.querySelectorAll('*')]
      .slice(0, 8)
      .map((el) => {
        const style = getComputedStyle(el);
        return {
          cls: el.className,
          bg: style.backgroundColor,
          padding: style.padding,
        };
      });
    const cb = pop.querySelector('.ant-checkbox-inner');
    const boxes = [...pop.querySelectorAll('[class*="checkbox"]')]
      .slice(0, 6)
      .map((el) => ({
        cls: el.className,
        bg: getComputedStyle(el).backgroundColor,
      }));
    return {
      html: pop.outerHTML.slice(0, 3000),
      parts,
      checkbox: cb
        ? {
            bg: getComputedStyle(cb).backgroundColor,
            border: getComputedStyle(cb).borderColor,
          }
        : null,
      boxes,
    };
  });
  console.log('POPOVER', JSON.stringify(info, null, 1));
  await page.screenshot({ path: `${OUT}/impl-filter.png` });
  await context.close();
}

async function main() {
  const browser = await chromium.launch();
  await debugBoard(browser);
  await debugGantt(browser);
  await debugTablet(browser);
  await debugMobile(browser);
  await debugFilter(browser);
  await shot(browser, {
    width: 2560,
    height: 1400,
    url: '/projects/1',
    path: `${OUT}/impl-project-2560.png`,
  });
  await shot(browser, {
    width: 1440,
    height: 1000,
    url: '/projects/1',
    path: `${OUT}/impl-project-1440.png`,
  });
  await shot(browser, {
    width: 1440,
    height: 1000,
    url: '/projects/1',
    path: `${OUT}/impl-project-scrolled.png`,
    scroll: 500,
  });
  await shot(browser, {
    width: 1440,
    height: 1200,
    url: '/tasks/13',
    path: `${OUT}/impl-task.png`,
  });
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
