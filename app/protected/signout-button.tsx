'use client';

import { useState } from 'react';

export default function SignOutButton() {
  const [isLoading, setIsLoading] = useState(false);

  const handleSignOut = async () => {
    setIsLoading(true);

    try {
      if ('serviceWorker' in navigator && 'PushManager' in window) {
        try {
          const registration = await navigator.serviceWorker.getRegistration();
          const device = await registration?.pushManager.getSubscription();
          if (device) {
            await device.unsubscribe();
            void fetch('/api/push', {
              method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ endpoint: device.endpoint, remove: true }),
            }).catch(() => {});
          }
        } catch { /* Sign out even if browser push is unavailable. */ }
      }
      await fetch('/api/auth/signout', {
        method: 'POST',
      });
      window.location.href = '/';
    } catch (error) {
      console.error('Logout error:', error);
      window.location.href = '/';
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleSignOut}
      disabled={isLoading}
      className="btn-ghost text-sm disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isLoading ? 'Signing out...' : 'Sign out'}
    </button>
  );
}
