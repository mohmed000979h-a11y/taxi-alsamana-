import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

// تسجيل الـ Service Worker ليعمل كل شيء محلياً ومن دون إنترنت بعد أول زيارة.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then(async () => {
        try {
          const reg = await navigator.serviceWorker.ready;
          const worker = reg.active;
          if (!worker) return;
          // نمرّر كل الملفات التي حمّلها المتصفح فعلاً لتُخزَّن محلياً، فيعمل
          // الموقع بلا إنترنت من أول زيارة حتى في وضع التطوير (Modules غير مُجمّعة).
          const urls = Array.from(
            new Set(
              performance
                .getEntriesByType('resource')
                .map((e) => (e as PerformanceResourceTiming).name)
                .filter((u) => u.startsWith(window.location.origin))
            )
          );
          urls.push(window.location.origin + '/');
          worker.postMessage({type: 'WARM', urls});
        } catch {
          /* تجاهل — التخزين المسبق من الـ install يكفي */
        }
      })
      .catch((err) => {
        console.warn('تعذّر تسجيل Service Worker:', err);
      });
  });
}
