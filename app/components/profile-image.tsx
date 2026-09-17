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
  username?: string;
  navigateToProfile?: boolean;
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
  navigateToProfile = false,
}: ProfileImageProps) {
  const [imageError, setImageError] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const router = useRouter();

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
  };

  useEffect(() => {
    if (src) {
      setImageError(false);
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
      router.push(`/profile/${username}`);
    }
  };

  const baseClasses = `rounded-full flex items-center justify-center font-semibold text-white overflow-hidden ${
    clickable || navigateToProfile ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''
  } ${sizeClasses[size]} ${className}`;

  if (imageSrc && !imageError) {
    return (
      <div className={baseClasses} onClick={handleClick}>
        <Image
          src={imageSrc}
          alt={alt}
          width={parseInt(sizeClasses[size].split(' ')[0]) * 4}
          height={parseInt(sizeClasses[size].split(' ')[0]) * 4}
          className="h-full w-full object-cover"
          onError={() => setImageError(true)}
          unoptimized={imageSrc.includes('data:')}
        />
      </div>
    );
  }

  const getInitials = () => {
    if (fallbackText) {
      return fallbackText.substring(0, 2).toUpperCase();
    }

    const words = alt.split(' ');
    if (words.length >= 2) {
      return (words[0][0] + words[words.length - 1][0]).toUpperCase();
    }
    return alt.substring(0, 2).toUpperCase();
  };

  const getBackgroundColor = () => {
    const colors = [
      'bg-teal-600',
      'bg-slate-700',
      'bg-emerald-700',
      'bg-cyan-700',
      'bg-stone-700',
      'bg-zinc-700',
    ];

    let hash = 0;
    for (let i = 0; i < alt.length; i++) {
      hash = alt.charCodeAt(i) + ((hash << 5) - hash);
    }

    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div className={`${baseClasses} ${getBackgroundColor()}`} onClick={handleClick}>
      {getInitials()}
    </div>
  );
}
