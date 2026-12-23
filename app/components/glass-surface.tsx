'use client';

import * as React from 'react';
import { LiquiGlass, type LiquiGlassProps } from '@liqui-design/glass';

export type GlassVariant = 'panel' | 'card' | 'bar' | 'toast';

interface GlassSurfaceProps extends Omit<LiquiGlassProps, 'children'> {
  variant?: GlassVariant;
  children: React.ReactNode;
}

const VARIANT_PRESETS: Record<GlassVariant, Partial<LiquiGlassProps>> = {
  panel: {
    radius: 26,
    bezel: 22,
    refraction: 72,
    blur: 2.2,
    frost: 0.72,
    specular: 0.94,
    saturation: 1.5,
    dispersion: 0,
    elevated: true,
  },
  card: {
    radius: 20,
    bezel: 16,
    refraction: 52,
    blur: 1.8,
    frost: 0.68,
    specular: 0.9,
    saturation: 1.45,
    dispersion: 0,
    elevated: false,
  },
  bar: {
    radius: 26,
    bezel: 20,
    refraction: 64,
    blur: 2.6,
    frost: 0.78,
    specular: 0.98,
    saturation: 1.6,
    dispersion: 0.14,
    elevated: true,
  },
  toast: {
    radius: 22,
    bezel: 18,
    refraction: 68,
    blur: 2.2,
    frost: 0.82,
    specular: 1,
    saturation: 1.6,
    dispersion: 0.16,
    elevated: true,
  },
};

let cachedCoarsePointer: boolean | null = null;
function isCoarsePointer(): boolean {
  if (typeof window === 'undefined') return false;
  if (cachedCoarsePointer === null) {
    cachedCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  }
  return cachedCoarsePointer;
}

const GlassSurface = React.memo(function GlassSurface({
  variant = 'panel',
  className = '',
  contentClassName = '',
  children,
  ...rest
}: GlassSurfaceProps) {
  const preset = VARIANT_PRESETS[variant];
  const [coarse, setCoarse] = React.useState(false);

  React.useEffect(() => {
    setCoarse(isCoarsePointer());
  }, []);

  // Disable multi-pass chromatic dispersion on touch/mobile GPUs for locked 60fps scrolling
  const mobileOverrides: Partial<LiquiGlassProps> = coarse
    ? { dispersion: 0 }
    : {};

  return (
    <LiquiGlass
      {...preset}
      {...mobileOverrides}
      {...rest}
      className={className}
      contentClassName={`${variant === 'panel' || variant === 'card' ? 'reading-surface' : ''} ${contentClassName}`}
    >
      {children}
    </LiquiGlass>
  );
});

export default GlassSurface;
