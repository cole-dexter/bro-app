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
    refraction: 76,
    blur: 2.5,
    frost: 0.72,
    specular: 0.94,
    saturation: 1.55,
    dispersion: 0,
    elevated: true,
  },
  card: {
    radius: 20,
    bezel: 16,
    refraction: 56,
    blur: 2,
    frost: 0.68,
    specular: 0.9,
    saturation: 1.48,
    dispersion: 0,
    elevated: false,
  },
  bar: {
    radius: 26,
    bezel: 20,
    refraction: 68,
    blur: 3,
    frost: 0.78,
    specular: 0.98,
    saturation: 1.65,
    dispersion: 0.16,
    elevated: true,
  },
  toast: {
    radius: 22,
    bezel: 18,
    refraction: 70,
    blur: 2.5,
    frost: 0.82,
    specular: 1,
    saturation: 1.65,
    dispersion: 0.18,
    elevated: true,
  },
};

export default function GlassSurface({
  variant = 'panel',
  className = '',
  contentClassName = '',
  children,
  ...rest
}: GlassSurfaceProps) {
  const preset = VARIANT_PRESETS[variant];

  return (
    <LiquiGlass
      {...preset}
      {...rest}
      className={className}
      contentClassName={contentClassName}
    >
      {children}
    </LiquiGlass>
  );
}
