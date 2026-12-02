import Image from 'next/image';

interface BrandLogoProps {
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
}

export default function BrandLogo({
  className = 'h-8 w-auto',
  width = 108,
  height = 36,
  priority = false,
}: BrandLogoProps) {
  return (
    <>
      <Image
        src="/logo/logo_black_small.png"
        alt="Bro"
        width={width}
        height={height}
        className={`dark:hidden ${className}`}
        priority={priority}
      />
      <Image
        src="/logo/logo_white_small.png"
        alt="Bro"
        width={width}
        height={height}
        className={`hidden dark:block ${className}`}
        priority={priority}
      />
    </>
  );
}
