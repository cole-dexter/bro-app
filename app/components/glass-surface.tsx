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
    blur: 2.5,
    frost: 0.72,
    specular: 0.92,
    saturation: 1.5,
    elevated: true,
  },
  card: {
    radius: 20,
    bezel: 16,
    refraction: 54,
    blur: 2,
    frost: 0.68,
    specular: 0.88,
    saturation: 1.45,
    elevated: false,
  },
  bar: {
    radius: 24,
    bezel: 18,
    refraction: 62,
    blur: 3,
    frost: 0.78,
    specular: 0.96,
    saturation: 1.6,
    elevated: true,
  },
  toast: {
    radius: 22,
    bezel: 18,
    refraction: 66,
    blur: 2.5,
    frost: 0.82,
    specular: 1,
    saturation: 1.6,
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
