import { sprinkles, themes } from '@michemayer/vanilla-extract-styles'

export const colorTheme = themes.colors.createTheme({ brandAccent: '#6750a4' })
export const shadowTheme = themes.shadows.createTheme({ color: 'brandAccent' })
export const elevation = sprinkles({ boxShadow: 'xs' })
