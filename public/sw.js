/* ============================================================================
 * تاكسي السماعنة 3D — Service Worker للعمل بدون إنترنت بالكامل
 * ----------------------------------------------------------------------------
 * الاستراتيجية: Network-First مع الرجوع للكاش (Cache Fallback).
 *   - أثناء الاتصال: تُجلب الملفات من الشبكة دائماً (فتحصل دائماً على آخر نسخة)
 *     ثم تُخزَّن نسخة محلية في المتصفح.
 *   - بلا إنترنت: يُخدَّم كل شيء من الكاش المحلي، فتعمل اللعبة كاملة.
 *   - عند التثبيت (install) تُخزَّن مسبقاً كل ملفات الإنتاج (قائمة تُحقن وقت
 *     البناء في self.__PRECACHE_MANIFEST__) + قشرة التطبيق، فيعمل الموقع
 *     بلا إنترنت من أول زيارة.
 * لا نتدخّل في الطلبات الخارجية (مثل بث الراديو) إطلاقاً.
 * ==========================================================================*/

const VERSION = 'v1';
const PRECACHE = 'samaana-precache-' + VERSION;
const RUNTIME = 'samaana-runtime-' + VERSION;

/* تُستبدل هذه القائمة وقت البناء بكافة ملفات dist/ (JS/CSS/HTML/الخطوط/الأيقونات). */
self.__PRECACHE_MANIFEST__ = self.__PRECACHE_MANIFEST__ || [];

const SHELL = ['/', '/index.html', '/manifest.json'];

/* ------------------------------------------------------------------ install */
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PRECACHE);
      const urls = Array.from(new Set(SHELL.concat(self.__PRECACHE_MANIFEST__)));
      await Promise.all(
        urls.map(async (url) => {
          try {
            await cache.add(new Request(url, { cache: 'reload' }));
          } catch {
            /* تجاهل أي ملف مفقود حتى لا يفشل التثبيت */
          }
        })
      );
      await self.skipWaiting();
    })()
  );
});

/* ----------------------------------------------------------------- activate */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.map((key) => (key === PRECACHE || key === RUNTIME ? null : caches.delete(key)))
      );
      await self.clients.claim();
    })()
  );
});

/* -------------------------------------------------------------------- utils */
async function putSafe(cache, req, res) {
  try {
    if (res && (res.ok || res.type === 'opaque')) {
      await cache.put(req, res.clone());
    }
  } catch {
    /* بعض الطلبات لا يمكن تخزينها — نتجاهلها */
  }
}

async function handle(req) {
  const isNav = req.mode === 'navigate';
  const precache = await caches.open(PRECACHE);
  const runtime = await caches.open(RUNTIME);

  try {
    const fresh = await fetch(req);
    if (isNav) {
      await putSafe(precache, '/index.html', fresh);
      await putSafe(precache, req, fresh);
    } else {
      await putSafe(runtime, req, fresh);
    }
    return fresh;
  } catch {
    /* لا يوجد إنترنت — نُخدّم من الكاش */
    const hit = isNav
      ? (await precache.match(req, { ignoreSearch: true })) ||
        (await precache.match('/index.html')) ||
        (await precache.match('/'))
      : (await runtime.match(req, { ignoreSearch: true })) ||
        (await precache.match(req, { ignoreSearch: true }));
    if (hit) return hit;

    if (isNav) {
      const shell = (await precache.match('/index.html')) || (await precache.match('/'));
      if (shell) return shell;
    }
    return new Response('أنت غير متصل بالإنترنت — أعد المحاولة بعد الاتصال.', {
      status: 503,
      statusText: 'Offline',
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
}

/* ------------------------------------------------------------------- fetch */
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }
  /* مهم: نتجاهل المصادر الخارجية (بث الراديو/القُرّاء) تماماً */
  if (url.origin !== self.location.origin) return;

  event.respondWith(handle(req));
});

/* ----------------------------------------------------------------- message */
self.addEventListener('message', (event) => {
  const data = event.data;
  if (data === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  /* الصفحة تمرّر قائمة بكل الملفات التي حمّلها المتصفح لتُخزَّن محلياً فوراً */
  if (data && data.type === 'WARM' && Array.isArray(data.urls)) {
    event.waitUntil(
      (async () => {
        const cache = await caches.open(RUNTIME);
        await Promise.all(
          data.urls.map(async (url) => {
            if (typeof url !== 'string') return;
            try {
              const res = await fetch(url, { cache: 'reload' });
              if (res && (res.ok || res.type === 'opaque')) await cache.put(url, res.clone());
            } catch {
              /* تجاهل */
            }
          })
        );
      })()
    );
  }
});
