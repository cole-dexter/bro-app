self.addEventListener('push', event => {
  if (!event.data) return;
  const { userId, senderId, username } = event.data.json();
  event.waitUntil((async () => {
    // Avoid exposing a previous account's messages on a shared browser.
    const session = await fetch('/api/push', { cache: 'no-store' }).then(r => r.json()).catch(() => null);
    if (session?.userId !== userId) return;
    await self.registration.showNotification(`@${username} sent you a Bro`, {
      icon: '/logo/android-chrome-192x192.png',
      tag: `bro-${senderId}`,
      data: { userId, senderId },
      actions: [{ action: 'reply', title: 'Bro back' }],
    });
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    if (event.action === 'reply') {
      const { userId, senderId } = event.notification.data;
      const result = await fetch('/api/send-bro', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toUserId: senderId, expectedUserId: userId }),
      }).catch(() => null);
      if (result?.ok) return;
      await self.registration.showNotification('Couldn’t send your Bro. Open Bro to retry.');
      return;
    }
    await self.clients.openWindow('/protected');
  })());
});
