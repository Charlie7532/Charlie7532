import React from 'react'

import { HeaderThemeProvider } from './HeaderTheme'
import { LocaleProvider, type AppLocale } from './Locale'
import { ThemeProvider, type ThemeProviderProps } from './Theme'

export interface ProvidersProps extends Omit<ThemeProviderProps, 'children'> {
  children: React.ReactNode
  initialLocale?: AppLocale
}

export const Providers: React.FC<ProvidersProps> = ({
  children,
  themeMode,
  defaultTheme,
  initialLocale,
}) => {
  return (
    <LocaleProvider initialLocale={initialLocale}>
      <ThemeProvider themeMode={themeMode} defaultTheme={defaultTheme}>
        <HeaderThemeProvider>{children}</HeaderThemeProvider>
      </ThemeProvider>
    </LocaleProvider>
  )
}
