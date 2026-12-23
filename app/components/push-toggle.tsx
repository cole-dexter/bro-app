'use client';

import { useEffect, useState } from 'react';

export default function PushToggle({ publicKey }: { publicKey: string }) {
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>();
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) return;
    navigator.serviceWorker.register('/bro-sw.js').then(() => navigator.serviceWorker.ready)
      .then(async reg => {
        setActive(Boolean(await reg.pushManager.getSubscription()));
        setRegistration(reg);
      }).catch(() => setError('Notifications are unavailable in this browser.'));
  }, []);

  async function toggle() {
    if (!registration) return;
    setBusy(true);
    setError('');
    try {
      const device = active ? await registration.pushManager.getSubscription()
        : await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey });
      if (!device) { setActive(false); return; }
      try {
        const response = await fetch('/api/push', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...device.toJSON(), remove: active }),
        });
        if (!response.ok) throw new Error();
      } catch (error) {
        if (!active) await device.unsubscribe();
        throw error;
      }
      if (active) await device.unsubscribe();
      setActive(!active);
    } catch {
      setError(Notification.permission === 'denied' ? 'Allow notifications in your browser settings.' : 'Couldn’t update notifications. Try again.');
    } finally {
      setBusy(false);
    }
  }

  if (!registration && !error) return null;
  return (
    <section className="surface mb-5 rounded-2xl p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-bold">Bro notifications</h2>
        <button className="btn-secondary text-sm" disabled={busy || !registration} aria-pressed={active} onClick={toggle}>
          {active ? 'Turn off' : 'Turn on'}
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm">{error}</p>}
    </section>
  );
}
