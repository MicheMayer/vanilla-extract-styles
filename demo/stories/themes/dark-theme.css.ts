import { themes, utils } from '@michemayer/vanilla-extract-styles'
import type { ColorContract } from '@michemayer/vanilla-extract-styles'

/**
 * Theme exclusive colors
 *
 * For simplicity and maintainability, only a subset is used within the theme.
 */
export const colors = {
  ...utils.colors.createLightnessScale({ baseline: '#1a1a18', name: 'spacegray' }),
  ...utils.colors.createLightnessScale({ baseline: '#eaeaef', name: 'ivory' }),
  ...utils.colors.createLightnessScale({ baseline: '#9e2a2f', name: 'rust' }),
  ...utils.colors.createLightnessScale({ baseline: '#b4cdb4', name: 'sage' }),
  ...utils.colors.createLightnessScale({ baseline: '#ffac00', name: 'sun' }),
  ...utils.colors.createLightnessScale({ baseline: '#00aaff', name: 'ocean' }),
} as const

export const colorProperties = {
  primaryOneDefault: colors.spacegray010,
  primaryOneLight: colors.spacegray030,
  primaryOneDark: colors.spacegray000,

  secondaryDefault: colors.ocean030,
  secondaryLight: colors.ocean050,
  secondaryDark: colors.ocean040,

  textDefault: colors.ivory090,
  textLight: colors.ivory100,
  textDark: colors.ivory060,

  dangerDefault: colors.rust040,
  dangerLight: colors.rust060,
  dangerDark: colors.rust020,

  successDefault: colors.sage050,
  successLight: colors.sage090,
  successDark: colors.sage050,

  warningDefault: colors.sun050,
  warningLight: colors.sun070,
  warningDark: colors.sun030,
} satisfies ColorContract;

export default themes.colors.createTheme(
    colorProperties,
);