/* Loaded into the app's service worker: tapping an Alignment Gym reminder opens that check. */
self.addEventListener('notificationclick', (event) => {
  const ask = event.notification.data && event.notification.data.honest;
  if (ask !== 'hour' && ask !== 'night') return;
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((open) => {
    const app = open.find((c) => new URL(c.url).pathname.startsWith('/mindgym'));
    if (!app) return self.clients.openWindow(`/mindgym?tab=alignment&check=${ask}`);
    app.postMessage({ honest: ask });
    return app.focus();
  }));
});
