'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface ProfileImageProps {
  src?: string | null;
  alt: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  fallbackText?: string;
  clickable?: boolean;
  onClick?: () => void;
  username?: string; // Add username for navigation
  navigateToProfile?: boolean; // Whether to navigate to profile page
}

export default function ProfileImage({ 
  src, 
  alt, 
  size = 'md', 
  className = '', 
  fallbackText,
  clickable = false,
  onClick,
  username,
  navigateToProfile = false
}: ProfileImageProps) {
  const [imageError, setImageError] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const router = useRouter();
  
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg'
  };

  // Add cache-busting to ensure images update immediately
  useEffect(() => {
    if (src) {
      // Reset error state when src changes
      setImageError(false);
      
      // Add timestamp to prevent caching
      const timestamp = Date.now();
      const cacheBustedSrc = src.includes('data:') ? src : `${src}?t=${timestamp}`;
      setImageSrc(cacheBustedSrc);
    } else {
      setImageSrc(null);
    }
  }, [src]);

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (navigateToProfile && username) {
      console.log('ProfileImage: Navigating to profile with username:', username);
      console.log('ProfileImage: Username type:', typeof username);
      console.log('ProfileImage: Username length:', username.length);
      router.push(`/profile/${username}`);
    }
  };

  const baseClasses = `rounded-full flex items-center justify-center font-semibold text-white overflow-hidden ${
    (clickable || navigateToProfile) ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''
  } ${sizeClasses[size]} ${className}`;

  // If we have a valid image URL and no error, show the image
  if (imageSrc && !imageError) {
    return (
      <div 
        className={baseClasses}
        onClick={handleClick}
      >
        <Image
          src={imageSrc}
          alt={alt}
          width={parseInt(sizeClasses[size].split(' ')[0]) * 4} // 4x for retina
          height={parseInt(sizeClasses[size].split(' ')[0]) * 4}
          className="w-full h-full object-cover"
          onError={() => setImageError(true)}
          unoptimized={imageSrc.includes('data:')} // Disable optimization for data URLs
        />
      </div>
    );
  }

  // Fallback to initials or default avatar
  const getInitials = () => {
    if (fallbackText) {
      return fallbackText.substring(0, 2).toUpperCase();
    }
    
    // Extract initials from alt text (usually name)
    const words = alt.split(' ');
    if (words.length >= 2) {
      return (words[0][0] + words[words.length - 1][0]).toUpperCase();
    }
    return alt.substring(0, 2).toUpperCase();
  };

  const getBackgroundColor = () => {
    // Generate consistent color based on alt text
    const colors = [
      'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500',
      'bg-indigo-500', 'bg-yellow-500', 'bg-red-500', 'bg-teal-500'
    ];
    
    let hash = 0;
    for (let i = 0; i < alt.length; i++) {
      hash = alt.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div 
      className={`${baseClasses} ${getBackgroundColor()}`}
      onClick={handleClick}
    >
      {getInitials()}
    </div>
  );
}
