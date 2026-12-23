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

const sizeMap = {
  sm: { classes: 'w-8 h-8 text-xs', px: 32 },
  md: { classes: 'w-10 h-10 text-sm', px: 40 },
  lg: { classes: 'w-12 h-12 text-base', px: 48 },
  xl: { classes: 'w-20 h-20 text-xl', px: 80 },
};

const avatarColors = [
  'from-violet-600 to-indigo-900',
  'from-teal-600 to-cyan-900',
  'from-rose-600 to-red-900',
  'from-blue-600 to-sky-900',
  'from-orange-700 to-rose-900',
  'from-fuchsia-700 to-purple-900',
];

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

  useEffect(() => {
    if (src) {
      setImageError(false);
      setImageSrc(src);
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

  const { classes, px } = sizeMap[size];
  const isInteractive = clickable || (navigateToProfile && Boolean(username));

  const baseClasses = `shrink-0 rounded-full flex items-center justify-center font-bold text-white overflow-hidden ring-2 ring-[var(--avatar-ring)] ${
    isInteractive ? 'cursor-pointer hover:opacity-85 transition-opacity' : ''
  } ${classes} ${className}`;

  if (imageSrc && !imageError) {
    return (
      <div className={baseClasses} onClick={handleClick}>
        <Image
          src={imageSrc}
          alt={alt}
          width={px}
          height={px}
          className="h-full w-full object-cover"
          onError={() => setImageError(true)}
          unoptimized={
            imageSrc.includes('data:') ||
            imageSrc.startsWith('http') ||
            imageSrc.startsWith('/api/avatar/')
          }
        />
      </div>
    );
  }

  const getInitials = () => {
    const source = (fallbackText || alt || 'BR').trim();
    const words = source.split(/\s+/);
    if (words.length >= 2) {
      return (words[0][0] + words[words.length - 1][0]).toUpperCase();
    }
    return source.substring(0, 2).toUpperCase();
  };

  const getBackgroundColor = () => {
    let hash = 0;
    for (let i = 0; i < alt.length; i++) {
      hash = alt.charCodeAt(i) + ((hash << 5) - hash);
    }
    return avatarColors[Math.abs(hash) % avatarColors.length];
  };

  return (
    <div className={`${baseClasses} bg-gradient-to-br ${getBackgroundColor()}`} onClick={handleClick}>
      {getInitials()}
    </div>
  );
}
