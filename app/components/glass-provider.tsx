'use client';

import * as React from 'react';
import { LiquiThemeProvider, defaultGlassTheme } from '@liqui-design/glass';

const broGlassTheme = {
  glass: {
    ...defaultGlassTheme,
    material: 'auto' as const,
    profile: 'squircle' as const,
    finish: 'classic' as const,
    frost: 0.72,
    specular: 0.92,
    saturation: 1.5,
  },
};

export default function GlassProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LiquiThemeProvider theme={broGlassTheme} injectTokens={false}>
      {children}
    </LiquiThemeProvider>
  );
}
