'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SignOutButton() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSignOut = async () => {
    setIsLoading(true);
    
    try {
      // Get the current URL to determine the base URL
      const baseUrl = window.location.origin;
      
      const response = await fetch(`${baseUrl}/api/auth/signout`, {
        method: 'POST',
      });
      
      if (response.ok) {
        // Redirect to home page after successful logout
        router.push('/');
      } else {
        console.error('Logout failed');
        // Still redirect to home page even if logout fails
        router.push('/');
      }
    } catch (error) {
      console.error('Logout error:', error);
      // Redirect to home page even if there's an error
      router.push('/');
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
