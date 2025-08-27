'use client';

import { useState } from 'react';

export default function SignOutButton() {
  const [isLoading, setIsLoading] = useState(false);

  const handleSignOut = async () => {
    setIsLoading(true);
    
    try {
      // Send logout request to clear cookies
      await fetch('/api/auth/signout', {
        method: 'POST',
      });
      
      // Force a page refresh to ensure middleware re-runs
      // This will redirect the user to the home page since they're now logged out
      window.location.reload();
      
    } catch (error) {
      console.error('Logout error:', error);
      // If there's an error, still refresh the page
      window.location.reload();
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
