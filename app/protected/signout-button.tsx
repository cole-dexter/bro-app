'use client';

import { useState } from 'react';

export default function SignOutButton() {
  const [isLoading, setIsLoading] = useState(false);

  const handleSignOut = async () => {
    setIsLoading(true);
    
    try {
      // The server will handle the redirect after clearing cookies
      await fetch('/api/auth/signout', {
        method: 'POST',
      });
      // No need to handle redirect here - server does it
    } catch (error) {
      console.error('Logout error:', error);
      // If there's an error, force redirect to home page
      window.location.href = '/';
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button 
      onClick={handleSignOut}
      disabled={isLoading}
      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-2xl hover:bg-gray-200 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLoading ? 'Signing out...' : 'Sign out'}
    </button>
  );
}
