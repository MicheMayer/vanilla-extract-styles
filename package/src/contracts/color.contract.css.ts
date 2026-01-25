import { createThemeContract } from '@vanilla-extract/css'

/** Default values of color contract */
const properties = {
  primaryOneDefault: '',
  primaryOneLight: '',
  primaryOneDark: '',

  secondaryDefault: '',
  secondaryLight: '',
  secondaryDark: '',

  textDefault: '',
  textLight: '',
  textDark: '',

  dangerDefault: '',
  dangerLight: '',
  dangerDark: '',

  successDefault: '',
  successLight: '',
  successDark: '',

  warningDefault: '',
  warningLight: '',
  warningDark: '',

  shadowsDefault: '',
  shadowsLight: '',
  shadowsDark: '',
}

/** Theme contract */
export type ColorContract = typeof properties

/** Theme specific color */
export type ThemeColor = keyof typeof colorContract

type InferColorGroup<T extends string> = T extends `${infer Prefix}Default`
  ? Prefix
  : never

export type ColorGroup = InferColorGroup<ThemeColor>

/** Color contract, to be able to use theme specific colors */
export const colorContract = createThemeContract(properties)
