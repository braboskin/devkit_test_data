/* PWA-оболочка Atlas: кэш статики, сеть для API, офлайн-страница для навигации. */
const CACHE = 'atlas-shell-v1';
const SHELL = ['/', '/index.html', '/manifest.webmanifest', '/offline.html'];

/* Офлайн-данные (A12/AG13): ровно два списка, ≤20 записей. Остальные /api/** в
   кэш не попадают. */
const OFFLINE_CACHE = 'atlas-offline-v1';
const OFFLINE_LISTS = ['/api/documents', '/api/chats'];
const OFFLINE_LIMIT = 20;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      // Данные прошлой сборки не нужны, но офлайн-снимок переживает обновление.
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE && key !== OFFLINE_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

/** Ключ офлайн-кэша — путь без query: фильтры списка не плодят записи. */
function offlineKey(path) {
  return new URL(path, self.location.origin).href;
}

/** Свежесть записи списка: сортируем по `updated_at`/`created_at` убыв. */
function recency(item) {
  if (item === null || typeof item !== 'object') {
    return '';
  }
  const value = item.updated_at || item.created_at || '';
  return typeof value === 'string' ? value : '';
}

/** Сеть вперёд, при обрыве — последний снимок; в кэш только ≤20 записей. */
async function cachedList(request, path) {
  try {
    const response = await fetch(request);
    // Ошибки авторизации и сервера не должны подменять офлайн-снимок.
    if (response.ok) {
      const copy = response.clone();
      const data = await copy.json();
      if (Array.isArray(data)) {
        const items = data
          .slice()
          .sort((left, right) => recency(right).localeCompare(recency(left)))
          .slice(0, OFFLINE_LIMIT);
        const snapshot = new Response(
          JSON.stringify({ at: new Date().toISOString(), items }),
          { headers: { 'Content-Type': 'application/json' } },
        );
        const cache = await caches.open(OFFLINE_CACHE);
        await cache.put(offlineKey(path), snapshot);
      }
    }
    return response;
  } catch {
    const cached = await caches.match(offlineKey(path));
    return cached || Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') {
    return;
  }
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }
  // Данные не кэшируем: /api/** и /health — только сеть. Исключение —
  // два списка для офлайн-экрана (см. OFFLINE_LISTS выше).
  if (url.pathname.startsWith('/api/')) {
    if (OFFLINE_LISTS.includes(url.pathname)) {
      event.respondWith(cachedList(request, url.pathname));
    }
    return;
  }
  if (url.pathname === '/health') {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      // no-store: сеть проверяем по-настоящему, а не через HTTP-кэш браузера —
      // иначе при отсутствии сети навигация может «успешно» отдать устаревший index.html.
      fetch(request, { cache: 'no-store' })
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put('/index.html', copy));
          return response;
        })
        .catch(async () => {
          // Сеть недоступна: показываем офлайн-страницу оболочки, чтобы не
          // выдавать форму входа вместо сообщения об отсутствии связи.
          // Запасной вариант — закэшированный index.html, если офлайн-страницы нет.
          const offline = await caches.match('/offline.html');
          return offline || caches.match('/index.html');
        }),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        return cached;
      }
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    }),
  );
});

/* Web push: payload JSON {title, body, url}; без payload — запасное уведомление. */
function pushPayload(event) {
  try {
    const data = event.data ? event.data.json() : null;
    if (data && typeof data === 'object') {
      return {
        title:
          typeof data.title === 'string' && data.title !== ''
            ? data.title
            : 'Atlas',
        body: typeof data.body === 'string' ? data.body : '',
        url: typeof data.url === 'string' && data.url !== '' ? data.url : '/',
      };
    }
  } catch {
    // Битый payload не должен терять уведомление целиком.
  }
  return { title: 'Atlas', body: 'Напоминание', url: '/' };
}

self.addEventListener('push', (event) => {
  const payload = pushPayload(event);
  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/icons/icon-192.png',
      data: { url: payload.url },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        for (const client of clients) {
          // Уже открытое окно приложения фокусируем вместо новой вкладки.
          const opened = new URL(client.url);
          if (
            opened.origin === self.location.origin &&
            opened.pathname === new URL(url, self.location.origin).pathname
          ) {
            return client.focus();
          }
        }
        return self.clients.openWindow(url);
      }),
  );
});
